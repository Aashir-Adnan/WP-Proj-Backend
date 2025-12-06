const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const { executeQuery } = require("../../../../Services/Integrations/Database/queryExecution");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");
const PermissionManager = require('./PermissionManager');

async function paymentPlanHandler(req, decryptedPayload) {
  let connection;
  try {
    const { plan_id, payment_method, urdd_id, transaction_id, is_renewal = false, payment_details, selected_services = [] } = decryptedPayload;
    
    logMessage(["Payment Plan Handler - Processing:", { 
      plan_id, 
      payment_method,
      urdd_id,
      transaction_id,
      is_renewal,
      selected_services,
      payment_amount: payment_details?.amount
    }]);

    connection = await projectDB();

    // Get plan details with services
    const planQuery = `
      SELECT p.*, c.code as currency_code 
      FROM plans p 
      LEFT JOIN currencies c ON p.currency_id = c.id 
      WHERE p.id = ?
    `;
    const planResult = await executeQuery(planQuery, [plan_id], connection);
    
    if (planResult.length === 0) {
      throw new Error(`Plan with ID ${plan_id} not found`);
    }
    
    const plan = planResult[0];
    const services = JSON.parse(plan.services || '{}');
    
    // Calculate payment breakdown
    const paymentBreakdown = calculatePaymentBreakdown(plan, services, selected_services, is_renewal);
    
    logMessage(["Payment Breakdown:", paymentBreakdown]);

    // Validate payment amount
    if (payment_details?.amount) {
      const chargedAmount = parseFloat(payment_details.amount);
      const expectedAmount = paymentBreakdown.total_amount;
      
      if (Math.abs(chargedAmount - expectedAmount) > 0.01) {
        throw new Error(`Amount mismatch: Charged $${chargedAmount}, Expected $${expectedAmount}`);
      }
    }

    // Log transaction with detailed breakdown and get the created transaction ID
    const createdTransactionId = await logTransactionWithBreakdown(
      connection, 
            urdd_id,
      plan_id, 
      payment_method, 
      decryptedPayload.payment_method_id, 
      decryptedPayload.gateway_response, 
      transaction_id, 
      decryptedPayload.payment_response, 
      paymentBreakdown, 
      is_renewal
    );

    // Only process subscription and permissions if payment was successful
    if (decryptedPayload.payment_response === 'success') {
      // Handle subscription creation/update
      if (is_renewal) {
        await handleSubscriptionRenewal(connection, urdd_id, plan_id, paymentBreakdown, decryptedPayload.payment_method_id, decryptedPayload.gateway_subscription_id);
            } else {
        await handleNewSubscription(connection, urdd_id, plan_id, paymentBreakdown, decryptedPayload.payment_method_id, decryptedPayload.gateway_subscription_id);
      }

      // 🎯 NEW: Assign all plan permissions (services) to user
      const permissionResult = await PermissionManager.assignPlanPermissions(connection, urdd_id, plan_id, is_renewal);
      logMessage(['✅ Permission assignment result:', permissionResult]);
            } else {
      logMessage(["Payment failed - performing permission cleanup"]);
      
      // 🧹 NEW: Revoke permissions for failed payment (protects lifetime permissions)
      if (!is_renewal) { // Only cleanup for new subscriptions, renewals keep existing permissions
        try {
          const revokeResult = await PermissionManager.revokePlanPermissions(connection, urdd_id, plan_id);
          logMessage([`🧹 Permission revocation completed:`, revokeResult]);
        } catch (revokeError) {
          console.error("Permission revocation failed:", revokeError);
          // Don't throw - payment failure already handled, this is just cleanup
        }
      }
    }

    logMessage(["Payment plan processing completed successfully"]);
        
        return {
          success: decryptedPayload.payment_response === 'success',
          message: decryptedPayload.payment_response === 'success' ? "Payment processed successfully" : "Payment failed - no permissions assigned",
          payment_breakdown: paymentBreakdown,
          permissions_assigned: decryptedPayload.payment_response === 'success' ? "All plan permissions assigned" : "No permissions assigned"
        };
        
      } catch (error) {
    console.error("Payment Plan Handler Error:", error);
    throw new Error(`Failed to process payment plan: ${error.message}`);
  } 
}



function calculatePaymentBreakdown(plan, services, selectedServices, isRenewal) {
  const breakdown = {
    base_plan: parseFloat(plan.price),
    consumable_services: [],
    non_consumable_services: [],
    lifetime_services: [],
    total_amount: 0
  };

  // 🎯 KEY SIMPLIFICATION: All services included in base plan price
  // No additional costs for any service type
  breakdown.total_amount = breakdown.base_plan;

  // Track all services for processing purposes (no additional costs)
  for (const [serviceName, serviceConfig] of Object.entries(services)) {
    if (serviceConfig.type === 'consumable') {
      breakdown.consumable_services.push({
        name: serviceName,
        credits_per_use: serviceConfig.credits_per_use,
        count_cap: serviceConfig.count_cap || null,
        description: serviceConfig.description || ''
      });
    } else if (serviceConfig.type === 'non_consumable') {
      breakdown.non_consumable_services.push({
        name: serviceName,
        count_cap: serviceConfig.count_cap || null,
        description: serviceConfig.description || ''
      });
    } else if (serviceConfig.type === 'lifetime') {
      breakdown.lifetime_services.push({
        name: serviceName,
        count_cap: serviceConfig.count_cap || null,
        description: serviceConfig.description || ''
      });
    }
  }

  return breakdown;
}

async function logTransactionWithBreakdown(connection, urdd_id, plan_id, payment_method, payment_method_id, gateway_response, transaction_id, status, breakdown, is_renewal) {
  try {
    const subscriptionQuery = `
      SELECT id FROM application_subscriptions 
      WHERE urdd_id = ? AND plan_id = ?
      ORDER BY start_date DESC LIMIT 1
    `;
    
    const subscription = await executeQuery(subscriptionQuery, [urdd_id, plan_id], connection, false);
    const subscriptionId = subscription && subscription.length > 0 ? subscription[0].id : null;
    
    const planQuery = `SELECT currency_id FROM plans WHERE id = ?`;
    const plan = await executeQuery(planQuery, [plan_id], connection, false);
    const currencyId = plan && plan.length > 0 ? plan[0].currency_id : 1;
    
    const gatewayResponseData = {
      ...gateway_response,
      is_renewal: is_renewal,
      payment_breakdown: breakdown
    };
    
    const description = is_renewal 
      ? `Plan ${plan_id} renewal via ${payment_method} - ${status} (Amount: $${breakdown.total_amount})`
      : `Plan ${plan_id} initial payment via ${payment_method} - ${status} (Amount: $${breakdown.total_amount})`;
    
    const transactionQuery = `
      INSERT INTO transactions (
        urdd_id, 
        subscription_id, 
        user_payment_method_id, 
        amount, 
        currency_id, 
        transaction_type, 
        status, 
        gateway_response, 
        description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await executeQuery(transactionQuery, [
      urdd_id,
      subscriptionId,
      payment_method_id,
      breakdown.total_amount,
      currencyId,
      'plan_payment',
      status,
      JSON.stringify(gatewayResponseData),
      description
    ], connection, false);
    
    const transactionId = result.insertId;
    logMessage([`Transaction logged: ${description} (ID: ${transactionId})`]);
    
    return transactionId; // Return the created transaction ID
    
  } catch (error) {
    console.error("Error logging transaction:", error);
    throw error;
  }
}

async function trackServiceAccess(connection, urdd_id, plan_id, oneTimeServices, transaction_id) {
  try {
    const subscriptionQuery = `
      SELECT id FROM application_subscriptions 
      WHERE urdd_id = ? AND plan_id = ? AND status = 'active'
      ORDER BY start_date DESC LIMIT 1
    `;
    
    const subscription = await executeQuery(subscriptionQuery, [urdd_id, plan_id], connection, false);
    const subscriptionId = subscription && subscription.length > 0 ? subscription[0].id : null;
    
    if (!subscriptionId) {
      throw new Error("No active subscription found for service access tracking");
    }

    for (const service of oneTimeServices) {
      // Check if service already purchased
      const existingQuery = `
        SELECT id FROM subscription_utilization_logs 
        WHERE subscription_renewal_id = ? 
        AND usage_type = 'one_time_purchase'
        AND JSON_EXTRACT(metadata, '$.service_name') = ?
        AND JSON_EXTRACT(metadata, '$.is_active') = true
      `;
      
      const existing = await executeQuery(existingQuery, [subscriptionId, service.name], connection, false);
      
      if (existing && existing.length > 0) {
        logMessage([`Service ${service.name} already purchased, skipping`]);
        continue;
      }

      const metadata = {
        type: 'one_time_purchase',
        service_name: service.name,
        transaction_id: transaction_id,
        purchased_date: new Date().toISOString(),
        is_active: true,
        service_type: 'non_consumable'
      };

      const accessQuery = `
        INSERT INTO subscription_utilization_logs (
          subscription_renewal_id, amount, usage_type, metadata, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?)
      `;
      
      await executeQuery(accessQuery, [
        subscriptionId,
        0,
        'one_time_purchase',
        JSON.stringify(metadata),
        'system',
        'system'
      ], connection, false);
      
      logMessage([`Service access tracked: ${service.name}`]);
    }
    
  } catch (error) {
    console.error("Error tracking service access:", error);
    throw error;
  }
}

async function handleNewSubscription(connection, urdd_id, plan_id, breakdown, payment_method_id = null, gateway_subscription_id = null) {
  try {
    const existingQuery = `
      SELECT id FROM application_subscriptions 
      WHERE urdd_id = ? AND plan_id = ? AND status = 'active'
    `;
    
    const existing = await executeQuery(existingQuery, [urdd_id, plan_id], connection, false);
    
    if (existing && existing.length > 0) {
      logMessage(["Active subscription already exists, updating..."]);
      return;
    }
    
    const planQuery = `
      SELECT duration_type, ai_credits_amount, is_auto_renewable 
      FROM plans 
      WHERE id = ?
    `;
    
    const plan = await executeQuery(planQuery, [plan_id], connection, false);
    
    if (!plan || plan.length === 0) {
      throw new Error(`Plan with ID ${plan_id} not found`);
    }
    
    const planData = plan[0];
    const now = new Date();
    let expiryDate = new Date();
    
    if (planData.duration_type === 'monthly') {
      expiryDate.setMonth(expiryDate.getMonth() + 1);
    } else if (planData.duration_type === 'yearly') {
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    } else if (planData.duration_type === 'onetime') {
      expiryDate.setFullYear(expiryDate.getFullYear() + 10);
    }
    
    const subscriptionQuery = `
      INSERT INTO application_subscriptions (
        urdd_id, 
        plan_id, 
        user_payment_method_id,
        gateway_subscription_id,
        status, 
        start_date, 
        expiry_date, 
        auto_renew
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    await executeQuery(subscriptionQuery, [
      urdd_id,
      plan_id,
      payment_method_id,
      gateway_subscription_id,
      'active',
      now,
      expiryDate,
      planData.is_auto_renewable ? 1 : 0
    ], connection, false);
    
    logMessage([`New subscription created for user ${urdd_id}, plan ${plan_id}`]);
    
  } catch (error) {
    console.error("Error handling new subscription:", error);
    throw error;
  }
}

async function handleSubscriptionRenewal(connection, urdd_id, plan_id, breakdown, payment_method_id = null, gateway_subscription_id = null) {
  try {
    const subscriptionQuery = `
      SELECT id, start_date, expiry_date 
      FROM application_subscriptions 
      WHERE urdd_id = ? AND plan_id = ? AND status = 'active'
      ORDER BY start_date DESC LIMIT 1
    `;
    
    const subscription = await executeQuery(subscriptionQuery, [urdd_id, plan_id], connection, false);
    
    if (!subscription || subscription.length === 0) {
      throw new Error(`No active subscription found for user ${urdd_id}, plan ${plan_id}`);
    }
    
    const subData = subscription[0];
    const now = new Date();
    let newExpiryDate = new Date(subData.expiry_date);
    
    newExpiryDate.setMonth(newExpiryDate.getMonth() + 1);
    
    const updateQuery = `
      UPDATE application_subscriptions 
      SET expiry_date = ?, 
          status = 'active',
          user_payment_method_id = COALESCE(?, user_payment_method_id),
          gateway_subscription_id = COALESCE(?, gateway_subscription_id)
      WHERE id = ?
    `;
    
    await executeQuery(updateQuery, [newExpiryDate, payment_method_id, gateway_subscription_id, subData.id], connection, false);
    
    logMessage([`Subscription renewed for user ${urdd_id}, plan ${plan_id}, new expiry: ${newExpiryDate}`]);
    
  } catch (error) {
    console.error("Error handling subscription renewal:", error);
    throw error;
  }
}

// REMOVED: Credit allocation is now handled by child applications
// Portal only assigns permissions, not credits

// REMOVED: Lifetime permission granting is now handled by PermissionManager
// All services (consumable, non-consumable, lifetime) are handled uniformly

// REMOVED: Smart permission cleanup is now handled by PermissionManager
// Uses simplified approach: revoke plan permissions with lifetime protection


module.exports = paymentPlanHandler;
