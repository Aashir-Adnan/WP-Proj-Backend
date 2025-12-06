const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Plan Downgrade PreProcessing Function
 * Validates and prepares data for plan downgrade
 */
async function planDowngradePreProcess(req, decryptedPayload) {
  try {
    // Validate required parameters
    const { urdd_id, from_plan_id, to_plan_id, payment_method_id } = decryptedPayload;
    
    if (!urdd_id || typeof urdd_id !== 'number') {
      throw new Error('Valid urdd_id is required');
    }
    
    if (!from_plan_id || typeof from_plan_id !== 'number') {
      throw new Error('Valid from_plan_id is required');
    }
    
    if (!to_plan_id || typeof to_plan_id !== 'number') {
      throw new Error('Valid to_plan_id is required');
    }
    
    if (!payment_method_id || typeof payment_method_id !== 'number') {
      throw new Error('Valid payment_method_id is required');
    }
    
    // Validate that from_plan_id and to_plan_id are different
    if (from_plan_id === to_plan_id) {
      throw new Error('from_plan_id and to_plan_id must be different');
    }
    
    // Transform to invoice initiate format
    const processedPayload = {
      urdd_id: decryptedPayload.urdd_id,
      plan_id: decryptedPayload.to_plan_id,  // Target plan becomes plan_id
      payment_method_id: decryptedPayload.payment_method_id,
      amount: null,  // Will be calculated from plan price
      action: 'initiate_payment',
      is_downgrade: true,
      old_subscription_id: decryptedPayload.from_plan_id  // Current plan becomes old_subscription_id
    };
    
    logMessage(['Plan Downgrade PreProcess - Validated payload:', {
      urdd_id,
      from_plan_id,
      to_plan_id,
      payment_method_id,
      action: 'downgrade'
    }]);
    
    return processedPayload;
    
  } catch (error) {
    console.error('Plan Downgrade PreProcess Error:', error);
    throw error;
  }
}

module.exports = planDowngradePreProcess;
