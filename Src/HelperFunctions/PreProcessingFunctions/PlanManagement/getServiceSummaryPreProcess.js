const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Get Service Summary PreProcessing Function
 * Validates and prepares data for getting service usage summary
 */
async function getServiceSummaryPreProcess(req, decryptedPayload) {
  try {
    // Get urdd_id from path parameters
    const urdd_id = parseInt(req.params.urdd_id);
    
    if (!urdd_id || isNaN(urdd_id)) {
      throw new Error('Valid urdd_id is required in path parameters');
    }
    
    // Prepare payload for handler
    const processedPayload = {
      urdd_id,
      ...decryptedPayload
    };
    
    logMessage(['Get Service Summary PreProcess - Validated payload:', {
      urdd_id
    }]);
    
    return processedPayload;
    
  } catch (error) {
    console.error('Get Service Summary PreProcess Error:', error);
    throw error;
  }
}

module.exports = getServiceSummaryPreProcess;
