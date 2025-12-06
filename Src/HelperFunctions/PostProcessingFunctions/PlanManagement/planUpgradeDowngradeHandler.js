const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const { executeQuery } = require("../../../../Services/Integrations/Database/queryExecution");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");
const PaymentGatewayManager = require("../../../../Services/Integrations/Payments/PaymentGatewayManager");

/**
 * Plan Upgrade/Downgrade Handler
 * Handles plan upgrades and downgrades with proper subscription management
 */
async function planUpgradeDowngradeHandler(req, decryptedPayload) {
  let connection;
  try {
    const { action, urdd_id, from_plan_id, to_plan_id, payment_method_id } = decryptedPayload;
    
    if (!['upgrade', 'downgrade'].includes(action)) {
      throw new Error("Action must be either 'upgrade' or 'downgrade'");
    }
    
    logMessage([`Plan ${action} Handler - Processing:`, { 
      urdd_id, 
      from_plan_id, 
      to_plan_id,
      payment_method_id 
    }]);

    connection = await projectDB();

    // Validate plans exist
    const [fromPlan, toPlan] = await validatePlans(connection, from_plan_id, to_plan_id);
    
    // Get current active subscription
    const currentSubscription = await getCurrentActiveSubscription(connection, urdd_id, from_plan_id);
    
    if (!currentSubscription) {
      throw new Error(`No active subscription found for plan ${from_plan_id}`);
    }

    // Handle upgrade or downgrade
    if (action === 'upgrade') {
      return await handlePlanUpgrade(connection, urdd_id, currentSubscription, fromPlan, toPlan, payment_method_id);
    } else {
      return await handlePlanDowngrade(connection, urdd_id, currentSubscription, fromPlan, toPlan, payment_method_id);
    }
    
  } catch (error) {
    console.error("Plan Upgrade/Downgrade Handler Error:", error);
    throw new Error(`Failed to ${decryptedPayload.action} plan: ${error.message}`);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

/**
 * Handle Plan Upgrade
 * Creates new subscription immediately and deactivates old one
 */
async function handlePlanUpgrade(connection, urdd_id, currentSubscription, fromPlan, toPlan, payment_method_id) {
  try {
    logMessage([`Processing upgrade from ${fromPlan.name} to ${toPlan.name}`]);
    
    // 1. Create new subscription for upgraded plan (ACTIVE immediately)
    const newSubscription = await createApplicationSubscription(connection, {
      urdd_id,
      plan_id: toPlan.id,
      status: 'active',
      user_payment_method_id: payment_method_id,
      auto_renew: currentSubscription.auto_renew,
      start_date: new Date(),
      expiry_date: calculateExpiryDate(toPlan.duration_type)
    });
    
    // 2. Process payment for new plan (if payment method is Stripe)
    if (payment_method_id) {
      const paymentResult = await processUpgradePayment(connection, urdd_id, toPlan, payment_method_id, newSubscription.id);
      
      if (!paymentResult.success) {
        // Rollback: Delete the new subscription if payment fails
        await deleteApplicationSubscription(connection, newSubscription.id);
        throw new Error(`Payment failed for upgrade: ${paymentResult.error}`);
      }
      
      // Update subscription with gateway subscription ID
      if (paymentResult.gateway_subscription_id) {
        await updateApplicationSubscription(connection, newSubscription.id, {
          gateway_subscription_id: paymentResult.gateway_subscription_id
        });
      }
    }
    
    // 3. Deactivate old subscription
    await updateApplicationSubscription(connection, currentSubscription.id, {
      status: 'inactive'
    });
    
    // 4. Cancel old Stripe subscription if exists
    if (currentSubscription.gateway_subscription_id) {
      await cancelStripeSubscription(currentSubscription.gateway_subscription_id);
    }
    
    // 5. Allocate credits for new plan
    await allocateCreditsForUpgrade(connection, newSubscription.id, toPlan);
    
    // 6. 🎯 ASSIGN NEW PLAN PERMISSIONS
    const PermissionManager = require('../PaymentPlan/PermissionManager');
    
    // Revoke old plan permissions (protect lifetime permissions)
    await PermissionManager.revokePlanPermissions(connection, urdd_id, fromPlan.id);
    
    // Assign new plan permissions
    const permissionResult = await PermissionManager.assignPlanPermissions(
      connection, 
      urdd_id, 
      toPlan.id, 
      false // Not a renewal
    );
    logMessage(['✅ Upgrade permission assignment result:', permissionResult]);
    
    logMessage([`Plan upgrade completed successfully. New subscription ID: ${newSubscription.id}`]);
    
    return {
      success: true,
      message: `Plan upgraded successfully from ${fromPlan.name} to ${toPlan.name}`,
      new_subscription_id: newSubscription.id,
      old_subscription_id: currentSubscription.id,
      action: 'upgrade'
    };
    
  } catch (error) {
    console.error("Plan upgrade error:", error);
    throw error;
  }
}

/**
 * Handle Plan Downgrade
 * Creates new subscription with UPCOMING status, old remains active until expiry
 */
async function handlePlanDowngrade(connection, urdd_id, currentSubscription, fromPlan, toPlan, payment_method_id) {
  try {
    logMessage([`Processing downgrade from ${fromPlan.name} to ${toPlan.name}`]);
    
    // 0. Idempotency: check for existing upcoming to same plan
    const existingUpcoming = await executeQuery(`
      SELECT id FROM application_subscriptions 
      WHERE urdd_id = ? AND plan_id = ? AND status = 'upcoming' 
        AND start_date >= NOW()
      ORDER BY id DESC LIMIT 1
    `, [urdd_id, toPlan.id], connection, false);
    if (existingUpcoming.length > 0) {
      logMessage([`Upcoming subscription already exists (id=${existingUpcoming[0].id}) for user ${urdd_id} plan ${toPlan.id}; skipping duplicate.`]);
      return {
        success: true,
        message: `Downgrade already scheduled`,
        new_subscription_id: existingUpcoming[0].id,
        old_subscription_id: currentSubscription.id,
        grace_period_until: currentSubscription.expiry_date,
        action: 'downgrade'
      };
    }

    // 1. Create new subscription for downgraded plan (UPCOMING status)
    const newSubscription = await createApplicationSubscription(connection, {
      urdd_id,
      plan_id: toPlan.id,
      status: 'upcoming',  // Key: UPCOMING until grace period ends
      user_payment_method_id: payment_method_id,
      auto_renew: currentSubscription.auto_renew,
      start_date: currentSubscription.expiry_date, // Starts when current expires
      expiry_date: calculateExpiryDate(toPlan.duration_type, currentSubscription.expiry_date)
    });
    
    // 2. Stripe sync: set current cancel_at_period_end and create anchored new sub
    if (payment_method_id && currentSubscription.gateway_subscription_id) {
      const paymentManager = new PaymentGatewayManager('stripe');

      // Turn off auto-renew on Stripe for current sub (cancel at period end)
      await paymentManager.cancelSubscription(connection, {
        subscription_id: currentSubscription.gateway_subscription_id,
        cancel_at_period_end: true
      });

      // Create anchored subscription for downgraded plan
      // Fetch price_id from plan_config
      const planConfig = JSON.parse(toPlan.plan_config || '{}');
      const priceId = planConfig.stripe?.price_id;
      if (!priceId) {
        console.warn(`Downgrade: Missing Stripe price_id in plan_config for plan ${toPlan.id}; proceeding without gateway linkage.`);
      } else {
        // Get Stripe customer/payment method from user_payment_methods
        const pmRows = await executeQuery(`
          SELECT payment_details FROM user_payment_methods WHERE id = ? AND urdd_id = ?
        `, [payment_method_id, urdd_id], connection, false);
        if (pmRows.length > 0) {
          const pm = JSON.parse(pmRows[0].payment_details || '{}');
          const anchorUnix = Math.floor(new Date(currentSubscription.expiry_date).getTime() / 1000);
          const anchored = await stripeHandler.createAnchoredSubscription({
            customerId: pm.stripe_customer_id,
            priceId: priceId,
            paymentMethodId: pm.stripe_payment_method_id,
            anchorUnix,
            metadata: { urdd_id, plan_id: toPlan.id, context: 'downgrade_scheduled' }
          });
          if (anchored && anchored.success && anchored.subscription_id) {
            await updateApplicationSubscription(connection, newSubscription.id, {
              gateway_subscription_id: anchored.subscription_id
            });
          } else {
            console.warn(`Anchored subscription creation failed: ${anchored?.error}`);
          }
        }
      }
    }
    
    // 3. Turn off auto-renewal for current subscription (grace period logic)
    await updateApplicationSubscription(connection, currentSubscription.id, {
      auto_renew: 0  // Turn off auto-renewal
    });
    
    // 4. Log downgrade action for cron job processing
    await logDowngradeAction(connection, urdd_id, currentSubscription.id, newSubscription.id);
    
    // 5. 🎯 ASSIGN NEW PLAN PERMISSIONS (UPCOMING STATUS)
    const PermissionManager = require('../PaymentPlan/PermissionManager');
    
    // Note: For downgrade, we assign new permissions but they remain "upcoming"
    // Current plan permissions stay active until grace period ends
    // The cron job will activate these permissions when grace period expires
    const permissionResult = await PermissionManager.assignPlanPermissions(
      connection, 
      urdd_id, 
      toPlan.id, 
      false // Not a renewal
    );
    logMessage(['✅ Downgrade permission assignment result (upcoming):', permissionResult]);
    
    logMessage([`Plan downgrade initiated successfully. Grace period until: ${currentSubscription.expiry_date}`]);
    
    return {
      success: true,
      message: `Plan downgrade initiated from ${fromPlan.name} to ${toPlan.name}. Current plan active until ${currentSubscription.expiry_date}`,
      new_subscription_id: newSubscription.id,
      old_subscription_id: currentSubscription.id,
      grace_period_until: currentSubscription.expiry_date,
      action: 'downgrade'
    };
    
  } catch (error) {
    console.error("Plan downgrade error:", error);
    throw error;
  }
}

/**
 * Validate that both plans exist and are active
 */
async function validatePlans(connection, from_plan_id, to_plan_id) {
  const planQuery = `
    SELECT id, name, price, duration_type, services, is_active
    FROM plans 
    WHERE id IN (?, ?) AND is_active = 1
  `;
  
  const plans = await executeQuery(planQuery, [from_plan_id, to_plan_id], connection, false);
  
  if (plans.length !== 2) {
    throw new Error("One or both plans not found or inactive");
  }
  
  const fromPlan = plans.find(p => p.id == from_plan_id);
  const toPlan = plans.find(p => p.id == to_plan_id);
  
  return [fromPlan, toPlan];
}

/**
 * Get current active subscription for user and plan
 */
async function getCurrentActiveSubscription(connection, urdd_id, plan_id) {
  const query = `
    SELECT * FROM application_subscriptions 
    WHERE urdd_id = ? AND plan_id = ? AND status = 'active'
    ORDER BY id DESC
    LIMIT 1
  `;
  
  const result = await executeQuery(query, [urdd_id, plan_id], connection, false);
  return result.length > 0 ? result[0] : null;
}

/**
 * Create new application subscription
 */
async function createApplicationSubscription(connection, subscriptionData) {
  const query = `
    INSERT INTO application_subscriptions (
      urdd_id, plan_id, status, auto_renew, start_date, expiry_date
    ) VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  const result = await executeQuery(query, [
    subscriptionData.urdd_id,
    subscriptionData.plan_id,
    subscriptionData.status,
    subscriptionData.auto_renew,
    subscriptionData.start_date,
    subscriptionData.expiry_date
  ], connection, false);
  
  return { id: result.insertId, ...subscriptionData };
}

/**
 * Update application subscription
 */
async function updateApplicationSubscription(connection, id, updates) {
  const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
  const values = Object.values(updates);
  
  const query = `
    UPDATE application_subscriptions 
    SET ${setClause}
    WHERE id = ?
  `;
  
  await executeQuery(query, [...values, id], connection, false);
}

/**
 * Delete application subscription (for rollback)
 */
async function deleteApplicationSubscription(connection, id) {
  const query = `DELETE FROM application_subscriptions WHERE id = ?`;
  await executeQuery(query, [id], connection, false);
}

/**
 * Calculate expiry date based on duration type
 */
function calculateExpiryDate(duration_type, start_date = new Date()) {
  const expiryDate = new Date(start_date);
  
  switch (duration_type) {
    case 'monthly':
      expiryDate.setMonth(expiryDate.getMonth() + 1);
      break;
    case 'yearly':
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);
      break;
    case 'onetime':
      expiryDate.setFullYear(expiryDate.getFullYear() + 10); // 10 years for one-time
      break;
    default:
      expiryDate.setMonth(expiryDate.getMonth() + 1); // Default to monthly
  }
  
  return expiryDate;
}

/**
 * Process payment for upgrade (immediate payment)
 */
async function processUpgradePayment(connection, urdd_id, plan, payment_method_id, subscription_id) {
  try {
    // Get payment method details
    const paymentMethodQuery = `
      SELECT upm.*, spm.name as payment_method_name, spm.auto_renewal_type
      FROM user_payment_methods upm
      JOIN supported_payment_methods spm ON upm.supported_payment_method_id = spm.id
      WHERE upm.id = ? AND upm.urdd_id = ?
    `;
    
    const paymentMethods = await executeQuery(paymentMethodQuery, [payment_method_id, urdd_id], connection, false);
    
    if (paymentMethods.length === 0) {
      throw new Error("Payment method not found");
    }
    
    const paymentMethod = paymentMethods[0];
    
    // Use new payment abstraction for all payment methods
    const paymentManager = new PaymentGatewayManager(paymentMethod.payment_method_name.toLowerCase());
    
    const result = await paymentManager.initiatePayment(connection, {
      urdd_id,
      plan_id: plan.id,
      payment_method_id,
      amount: plan.price,
      gateway: paymentMethod.payment_method_name.toLowerCase()
    });
      return result;
    }
    
    // For other payment methods, handle manually or return success
    return {
      success: true,
      message: "Payment processed successfully",
      gateway_subscription_id: null
    };
    
  } catch (error) {
    console.error("Upgrade payment processing error:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Process payment for downgrade (scheduled payment)
 */
async function processDowngradePayment(connection, urdd_id, plan, payment_method_id, subscription_id) {
  try {
    // Similar to upgrade but may involve different Stripe handling for scheduled subscriptions
    return await processUpgradePayment(connection, urdd_id, plan, payment_method_id, subscription_id);
    
  } catch (error) {
    console.error("Downgrade payment processing error:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Cancel Stripe subscription
 */
async function cancelStripeSubscription(gateway_subscription_id) {
  try {
    const paymentManager = new PaymentGatewayManager('stripe');
    await paymentManager.cancelSubscription(null, {
      subscription_id: gateway_subscription_id
    });
    logMessage([`Stripe subscription ${gateway_subscription_id} cancelled successfully`]);
  } catch (error) {
    console.error(`Error cancelling Stripe subscription ${gateway_subscription_id}:`, error);
    // Don't throw - this is cleanup, shouldn't fail the main operation
  }
}

/**
 * Allocate credits for upgraded plan
 */
async function allocateCreditsForUpgrade(connection, subscription_id, plan) {
  try {
    // Create subscription renewal record with credits
    const renewalQuery = `
      INSERT INTO subscription_renewal (
        subscription_id, transaction_id, credits_given, credits_used, status, renewal_type, logged_at
      ) VALUES (?, ?, ?, 0, 'active', 'upgrade', NOW())
    `;
    
    await executeQuery(renewalQuery, [subscription_id, 0, plan.ai_credits_amount || 0], connection, false);
    logMessage([`Credits allocated for upgraded plan: ${plan.ai_credits_amount || 0}`]);
    
  } catch (error) {
    console.error("Error allocating credits for upgrade:", error);
    // Don't throw - credits can be allocated later
  }
}

/**
 * Log downgrade action for cron job processing
 */
async function logDowngradeAction(connection, urdd_id, old_subscription_id, new_subscription_id) {
  try {
    const logQuery = `
      INSERT INTO subscription_utilization_logs (
        subscription_renewal_id, amount, usage_type, metadata, created_by, updated_by
      ) VALUES (?, 0, 'downgrade_action', ?, 'system', 'system')
    `;
    
    const metadata = {
      action: 'downgrade',
      urdd_id,
      old_subscription_id,
      new_subscription_id,
      timestamp: new Date(),
      processed: false
    };
    
    await executeQuery(logQuery, [old_subscription_id, JSON.stringify(metadata)], connection, false);
    logMessage([`Downgrade action logged for cron processing`]);
    
  } catch (error) {
    console.error("Error logging downgrade action:", error);
    // Don't throw - this is for tracking only
  }
}

module.exports = planUpgradeDowngradeHandler;
