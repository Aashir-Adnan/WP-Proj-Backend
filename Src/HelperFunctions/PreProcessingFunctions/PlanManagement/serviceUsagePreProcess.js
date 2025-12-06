const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Service Usage PreProcessing Function
 * Validates and prepares data for service usage tracking
 */
async function serviceUsagePreProcess(req, decryptedPayload) {
  try {
    // Validate required parameters
    const { urdd_id, service_name, credits_needed = 0 } = decryptedPayload;
    
    if (!urdd_id || typeof urdd_id !== 'number') {
      throw new Error('Valid urdd_id is required');
    }
    
    if (!service_name || typeof service_name !== 'string') {
      throw new Error('Valid service_name is required');
    }
    
    if (typeof credits_needed !== 'number' || credits_needed < 0) {
      throw new Error('credits_needed must be a non-negative number');
    }
    
    // Prepare payload for handler
    const processedPayload = {
      urdd_id,
      service_name,
      credits_needed,
      ...decryptedPayload
    };
    
    logMessage(['Service Usage PreProcess - Validated payload:', {
      urdd_id,
      service_name,
      credits_needed
    }]);
    
    return processedPayload;
    
  } catch (error) {
    console.error('Service Usage PreProcess Error:', error);
    throw error;
  }
}

module.exports = serviceUsagePreProcess;
