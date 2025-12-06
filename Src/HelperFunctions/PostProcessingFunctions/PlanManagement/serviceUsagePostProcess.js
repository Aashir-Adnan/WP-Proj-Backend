const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const { executeQuery } = require("../../../../Services/Integrations/Database/queryExecution");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");

/**
 * Service Usage PostProcessing Function
 * Simplified - child applications handle their own usage tracking
 * This endpoint is kept for backward compatibility but returns a simple response
 */
async function serviceUsagePostProcess(req, decryptedPayload) {
  try {
    logMessage(['Service Usage PostProcess - Processing service usage:', decryptedPayload]);
    
    const { urdd_id, service_name, credits_needed = 0 } = decryptedPayload;
    
    if (!urdd_id || !service_name) {
      throw new Error('urdd_id and service_name are required');
    }
    
    // Since child apps handle their own usage tracking,
    // we just return a success response
    return {
      success: true,
      message: 'Service usage tracking is handled by child applications',
      service_name,
      credits_needed,
      note: 'Child applications should implement their own usage tracking logic'
    };
    
  } catch (error) {
    console.error('Service Usage PostProcess Error:', error);
    throw error;
  }
}

module.exports = serviceUsagePostProcess;
