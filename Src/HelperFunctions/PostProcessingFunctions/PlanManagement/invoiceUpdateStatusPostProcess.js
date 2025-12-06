const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const PaymentGatewayManager = require("../../../../Services/Integrations/Payments/PaymentGatewayManager");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");

/**
 * Invoice Update Status PostProcessing Function
 * Uses the new payment abstraction for unified processing
 */
async function invoiceUpdateStatusPostProcess(req, decryptedPayload) {
  let connection;
  try {
    logMessage(['Invoice Update Status PostProcess - Processing with new payment abstraction:', decryptedPayload]);
    
    connection = await projectDB();
    const paymentManager = new PaymentGatewayManager('stripe', connection);
    
    // Use the new payment abstraction for status updates
    const result = await paymentManager.updateStatus(decryptedPayload);
    
    logMessage(['Invoice Update Status PostProcess - Payment abstraction result:', result]);
    
    return result;
    
  } catch (error) {
    console.error('Invoice Update Status PostProcess Error:', error);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = invoiceUpdateStatusPostProcess;