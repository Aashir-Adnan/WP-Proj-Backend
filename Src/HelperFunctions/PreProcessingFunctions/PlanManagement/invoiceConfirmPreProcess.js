const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Invoice Confirm PreProcessing Function
 * Validates and prepares data for invoice payment confirmation
 */
async function invoiceConfirmPreProcess(req, decryptedPayload) {
  try {
    // Validate required parameters
    const { transaction_id, payment_intent_id, status } = decryptedPayload;
    
    // 🎯 FIX: Accept both string and number for transaction_id
    if (!transaction_id || (typeof transaction_id !== 'string' && typeof transaction_id !== 'number')) {
      throw new Error('Valid transaction_id is required');
    }
    
    if (!payment_intent_id || typeof payment_intent_id !== 'string') {
      throw new Error('Valid payment_intent_id is required');
    }
    
    // 🎯 FIX: Make status optional and default to 'success'
    const paymentStatus = status || 'success';
    if (typeof paymentStatus !== 'string') {
      throw new Error('Valid status is required');
    }
    
    // Validate status values
    const validStatuses = ['success', 'failed'];
    if (!validStatuses.includes(paymentStatus)) {
      throw new Error('Status must be either "success" or "failed"');
    }
    
    // 🎯 FIX: Add action directly to original payload instead of returning new object
    decryptedPayload.action = 'confirm_payment';
    decryptedPayload.status = paymentStatus; // Ensure status is set
    
    logMessage(['Invoice Confirm PreProcess - Validated payload:', {
      transaction_id,
      payment_intent_id,
      status: paymentStatus,
      action: 'confirm_payment'
    }]);
    
    // Return success indicator instead of modified payload
    return { success: true, message: 'Validation passed' };
    
  } catch (error) {
    console.error('Invoice Confirm PreProcess Error:', error);
    throw error;
  }
}

module.exports = invoiceConfirmPreProcess;