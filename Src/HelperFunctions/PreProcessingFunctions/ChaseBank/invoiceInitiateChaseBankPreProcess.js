const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Chase Bank Invoice Initiate PreProcessing Function
 * Validates payment data and prepares for Chase Bank payment processing
 * Matches old code pattern: validates and prepares data for post-processor
 */
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");
const { executeQuery } = require("../../../../Services/Integrations/Database/queryExecution");

async function invoiceInitiateChaseBankPreProcess(req, decryptedPayload) {
  let connection;
  try {
    logMessage(['Chase Bank Invoice Initiate PreProcess - Starting']);
    logMessage(['DEBUG - decryptedPayload structure:', JSON.stringify(decryptedPayload, null, 2)]);

    // Extract from both decryptedPayload.body (encrypted) and decryptedPayload (unencrypted)
    const payload = decryptedPayload.body || decryptedPayload;

    // Resolve URDD from multiple sources
    const urdd_id =
      payload?.urdd_id ||
      decryptedPayload?.actionPerformerURDD ||
      req?.body?.actionPerformerURDD ||
      req?.query?.actionPerformerURDD ||
      req?.user?.urdd_id ||
      null;

    const plan_id = payload?.plan_id ?? req?.body?.plan_id ?? null;
    const payment_method_id = payload?.payment_method_id ?? req?.body?.payment_method_id ?? null;
    const amount = payload?.amount ?? req?.body?.amount ?? null;
    const currency = payload?.currency ?? req?.body?.currency ?? 'USD';
    const top_up = payload?.top_up ?? req?.body?.top_up ?? false;
    const old_subscription_id = payload?.old_subscription_id ?? req?.body?.old_subscription_id ?? null;
    const additional_credits = payload?.additional_credits ?? req?.body?.additional_credits ?? 0;
    const is_upgrade = payload?.is_upgrade ?? req?.body?.is_upgrade ?? false;
    const is_downgrade = payload?.is_downgrade ?? req?.body?.is_downgrade ?? false;
    const action = payload?.action ?? req?.body?.action ?? 'initiate_payment';

    logMessage(["[ChaseBank Initiate] resolved urdd_id:", urdd_id, "plan:", plan_id, "pm:", payment_method_id, "amount:", amount]);

    // Validate required fields (matching old code lines 33-47)
    if (!urdd_id) {
      throw new Error("URDD ID is required");
    }
    if (!plan_id) {
      throw new Error("Plan ID is required");
    }
    if (!payment_method_id) {
      throw new Error("Payment method ID is required");
    }
    if (amount === undefined || amount === null) {
      throw new Error("Amount is required");
    }
    if (amount < 0) {
      throw new Error("Amount must be greater than or equal to 0");
    }

    // Get database connection
    connection = await projectDB();

    try {
      // Validate user exists (matching old code lines 53-66)
      const userQuery = `
        SELECT u.*, urdd.user_role_designation_department_id, urdd.status as urdd_status
        FROM users u
        JOIN user_roles_designations_department urdd ON urdd.user_id = u.user_id
        WHERE urdd.user_role_designation_department_id = ?
        LIMIT 1
      `;
      
      const userResult = await executeQuery(userQuery, [urdd_id], connection, false);
      if (userResult.length === 0) {
        throw new Error('User not found');
      }
      const user = userResult[0];

      // Validate plan exists (matching old code lines 69-78)
      const planQuery = `
        SELECT * FROM plans WHERE id = ? AND is_active = 1
      `;
      
      const planResult = await executeQuery(planQuery, [plan_id], connection, false);
      if (planResult.length === 0) {
        throw new Error('Plan not found or inactive');
      }
      const plan = planResult[0];

      // Validate payment method exists and belongs to user (matching old code lines 81-99)
      const paymentMethodQuery = `
        SELECT upm.*, spm.name as payment_method_name, spm.provider_details
        FROM user_payment_methods upm
        JOIN supported_payment_methods spm ON upm.supported_payment_method_id = spm.id
        WHERE upm.id = ? AND upm.urdd_id = ? AND (upm.is_active = true OR upm.is_active = 1)
        AND (
          LOWER(TRIM(spm.name)) = 'chase bank'
          OR LOWER(TRIM(spm.name)) = 'chase'
          OR LOWER(TRIM(spm.name)) = 'chasebank'
          OR LOWER(TRIM(spm.name)) LIKE '%chase%'
        )
      `;
      
      const paymentMethodResult = await executeQuery(paymentMethodQuery, [payment_method_id, urdd_id], connection, false);
      if (paymentMethodResult.length === 0) {
        throw new Error('Chase Bank payment method not found or does not belong to user');
      }
      const paymentMethod = paymentMethodResult[0];

      // For top-ups, validate old subscription exists (matching old code lines 102-112)
      if (top_up && old_subscription_id) {
        const subscriptionQuery = `
          SELECT * FROM application_subscriptions 
          WHERE id = ? AND urdd_id = ? AND status = 'active'
        `;
        
        const subscriptionResult = await executeQuery(subscriptionQuery, [old_subscription_id, urdd_id], connection, false);
        if (subscriptionResult.length === 0) {
          throw new Error('Old subscription not found or inactive');
        }
      }

      // Check for free plans (matching old code line 115)
      const is_free_plan = plan.price === 0 || plan.price === "0" || amount === 0;

      // FLATTEN: Copy values from payload to decryptedPayload top level so post-processor can find them
      // Convert string numbers to actual numbers
      const numericFields = ['urdd_id', 'plan_id', 'payment_method_id', 'amount', 'old_subscription_id', 'additional_credits'];
      
      numericFields.forEach(key => {
        const value = payload[key];
        if (value !== undefined && value !== null) {
          const numValue = Number(value);
          decryptedPayload[key] = isNaN(numValue) ? value : numValue;
        }
      });

      // Copy other fields
      ['currency', 'action'].forEach(key => {
        if (payload[key] !== undefined && payload[key] !== null) {
          decryptedPayload[key] = payload[key];
        }
      });

      // Copy boolean fields
      decryptedPayload.top_up = top_up === true || top_up === 'true' || top_up === 1;
      decryptedPayload.is_upgrade = is_upgrade === true || is_upgrade === 'true' || is_upgrade === 1;
      decryptedPayload.is_downgrade = is_downgrade === true || is_downgrade === 'true' || is_downgrade === 1;

      // Also copy urdd_id if resolved from multiple sources
      if (urdd_id) {
        const numUrddId = Number(urdd_id);
        decryptedPayload.urdd_id = isNaN(numUrddId) ? urdd_id : numUrddId;
      }

      // Store resolved entities for post-processor (matching old code lines 117-128)
      decryptedPayload.user = user;
      decryptedPayload.plan = plan;
      decryptedPayload.payment_method = paymentMethod;
      decryptedPayload.is_free_plan = is_free_plan;

      logMessage(['Chase Bank Invoice Initiate PreProcess - Validation completed successfully']);
      
      return {
        success: true,
        message: 'Chase Bank payment validation completed',
        data: {
          urdd_id: decryptedPayload.urdd_id,
          plan_id: decryptedPayload.plan_id,
          payment_method_id: decryptedPayload.payment_method_id,
          amount: decryptedPayload.amount,
          currency: decryptedPayload.currency,
          top_up: decryptedPayload.top_up,
          old_subscription_id: decryptedPayload.old_subscription_id,
          additional_credits: decryptedPayload.additional_credits,
          is_upgrade: decryptedPayload.is_upgrade,
          is_downgrade: decryptedPayload.is_downgrade,
          is_free_plan,
          plan_name: plan.name,
          payment_method_name: paymentMethod.payment_method_name
        }
      };

    } finally {
      if (connection) {
        connection.release();
      }
    }

  } catch (error) {
    console.error('Chase Bank Invoice Initiate PreProcess Error:', error);
    throw error;
  }
}

module.exports = invoiceInitiateChaseBankPreProcess;

