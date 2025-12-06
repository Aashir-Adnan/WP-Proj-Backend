const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const PaymentGatewayManager = require("../../../../Services/Integrations/Payments/PaymentGatewayManager");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");

/**
 * Get Invoice Status PostProcessing Function
 * Uses the new payment abstraction for unified processing
 */
async function getInvoiceStatusPostProcess(req, decryptedPayload) {
  let connection;
  try {
    logMessage(['Get Invoice Status PostProcess - Processing with new payment abstraction:', decryptedPayload]);
    
    connection = await projectDB();
    const paymentManager = new PaymentGatewayManager('stripe', connection);
    
    // Use the new payment abstraction for status checking
    const result = await paymentManager.getStatus(decryptedPayload.transaction_id);
    
    logMessage(['Get Invoice Status PostProcess - Payment abstraction result:', result]);
    
    return result;
    
  } catch (error) {
    console.error('Get Invoice Status PostProcess Error:', error);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = getInvoiceStatusPostProcess;