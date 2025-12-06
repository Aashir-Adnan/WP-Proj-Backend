const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Invoice Initiate PreProcessing Function
 * Validates and prepares data for invoice payment initiation
 */
async function invoiceInitiatePreProcess(req, decryptedPayload) {
  try {
    // Extract from both decryptedPayload.body (encrypted) and decryptedPayload (unencrypted) - matching old code pattern
    const payload = decryptedPayload.body || decryptedPayload;
    
    // FLATTEN: Copy values from payload to decryptedPayload top level so post-processor can find them
    // This matches old code behavior where preprocessor modifies decryptedPayload in place
    Object.keys(payload).forEach(key => {
      if (payload[key] !== undefined && payload[key] !== null) {
        decryptedPayload[key] = payload[key];
      }
    });
    
    // Now extract from decryptedPayload (top level) for validation
    const { urdd_id, plan_id, payment_method_id, amount, is_upgrade, is_downgrade, old_subscription_id } = decryptedPayload;
    
    if (!urdd_id || typeof urdd_id !== 'number') {
      throw new Error('Valid urdd_id is required');
    }
    
    if (!plan_id || typeof plan_id !== 'number') {
      throw new Error('Valid plan_id is required');
    }
    
    // NEW: Add upgrade/downgrade specific validation
    if (is_upgrade || is_downgrade) {
      if (!old_subscription_id || typeof old_subscription_id !== 'number') {
        throw new Error('Valid old_subscription_id is required for upgrade/downgrade');
      }
      
      // Validate that plan_id and old_subscription_id are different for upgrades/downgrades
      if (is_upgrade && plan_id === old_subscription_id) {
        throw new Error('Cannot upgrade to the same plan');
      }
      
      if (is_downgrade && plan_id === old_subscription_id) {
        throw new Error('Cannot downgrade to the same plan');
      }
    }
    
    // 🆓 FREE PLAN: amount can be 0 and payment_method_id is NOT required
    if (amount === 0) {
      decryptedPayload.action = 'initiate_payment';
      logMessage(['🆓 FREE PLAN detected in preprocessor']);
      decryptedPayload.is_free_plan = true;
      return { success: true, message: 'Free plan detected; payment method not required' };
    }

    // 🧾 PAID PLAN: require valid payment_method_id and amount > 0
    if (!payment_method_id || typeof payment_method_id !== 'number') {
      throw new Error('Valid payment_method_id is required');
    }
    
    if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
      throw new Error('Valid amount (> 0) is required for paid plans');
    }
    
    // 🎯 FIX: Add action directly to the original payload
    decryptedPayload.action = 'initiate_payment';
    
    logMessage(['Invoice Initiate PreProcess - Validated payload:', {
      urdd_id,
      plan_id,
      payment_method_id,
      amount,
      action: 'initiate_payment',
      is_free_plan: amount === 0,
      is_upgrade: is_upgrade || false,
      is_downgrade: is_downgrade || false,
      old_subscription_id: old_subscription_id || null
    }]);
    
    // Return success indicator instead of modified payload
    return { success: true, message: 'Validation passed' };
    
  } catch (error) {
    console.error('Invoice Initiate PreProcess Error:', error);
    throw error;
  }
}

module.exports = invoiceInitiatePreProcess;