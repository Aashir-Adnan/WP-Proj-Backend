const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Get Invoice Status PreProcessing Function
 * Validates and prepares data for getting invoice status
 */
async function getInvoiceStatusPreProcess(req, decryptedPayload) {
  try {
    // Get transaction_id from path parameters
    const transaction_id = req.params.transaction_id;
    
    if (!transaction_id || typeof transaction_id !== 'string') {
      throw new Error('Valid transaction_id is required in path parameters');
    }
    
    // Prepare payload for handler
    const processedPayload = {
      transaction_id,
      action: 'get_status',
      ...decryptedPayload
    };
    
    logMessage(['Get Invoice Status PreProcess - Validated payload:', {
      transaction_id,
      action: 'get_status'
    }]);
    
    return processedPayload;
    
  } catch (error) {
    console.error('Get Invoice Status PreProcess Error:', error);
    throw error;
  }
}

module.exports = getInvoiceStatusPreProcess;
