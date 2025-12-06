const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Invoice Update Status PreProcessing Function
 * Validates and prepares data for invoice status update
 */
async function invoiceUpdateStatusPreProcess(req, decryptedPayload) {
  try {
    // Validate required parameters
    const { payment_intent_id, status } = decryptedPayload;
    
    if (!payment_intent_id || typeof payment_intent_id !== 'string') {
      throw new Error('Valid payment_intent_id is required');
    }
    
    if (!status || typeof status !== 'string') {
      throw new Error('Valid status is required');
    }
    
    // Validate status values
    const validStatuses = ['succeeded', 'failed', 'cancelled', 'requires_payment_method'];
    if (!validStatuses.includes(status)) {
      throw new Error('Status must be one of: succeeded, failed, cancelled, requires_payment_method');
    }
    
    // Add action to payload for handler
    const processedPayload = {
      ...decryptedPayload,
      action: 'update_status'
    };
    
    logMessage(['Invoice Update Status PreProcess - Validated payload:', {
      payment_intent_id,
      status,
      action: 'update_status'
    }]);
    
    return processedPayload;
    
  } catch (error) {
    console.error('Invoice Update Status PreProcess Error:', error);
    throw error;
  }
}

module.exports = invoiceUpdateStatusPreProcess;
