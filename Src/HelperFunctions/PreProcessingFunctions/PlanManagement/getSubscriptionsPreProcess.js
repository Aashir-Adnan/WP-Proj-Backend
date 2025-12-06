const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Get Subscriptions PreProcessing Function
 * Validates and prepares data for getting user subscriptions
 */
async function getSubscriptionsPreProcess(req, decryptedPayload) {
  try {
    // Get urdd_id from path parameters
    const urdd_id = parseInt(req.params.urdd_id);
    const status = req.query.status || 'all';
    
    if (!urdd_id || isNaN(urdd_id)) {
      throw new Error('Valid urdd_id is required in path parameters');
    }
    
    // Validate status parameter
    const validStatuses = ['active', 'inactive', 'all'];
    if (!validStatuses.includes(status)) {
      throw new Error('Status must be one of: active, inactive, all');
    }
    
    // Prepare payload for handler
    const processedPayload = {
      urdd_id,
      status,
      ...decryptedPayload
    };
    
    logMessage(['Get Subscriptions PreProcess - Validated payload:', {
      urdd_id,
      status
    }]);
    
    return processedPayload;
    
  } catch (error) {
    console.error('Get Subscriptions PreProcess Error:', error);
    throw error;
  }
}

module.exports = getSubscriptionsPreProcess;
