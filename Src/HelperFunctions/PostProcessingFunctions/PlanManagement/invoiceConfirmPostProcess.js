const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const PaymentGatewayManager = require("../../../../Services/Integrations/Payments/PaymentGatewayManager");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");

/**
 * Invoice Confirm PostProcessing Function
 * Uses the new payment abstraction for unified processing
 */
async function invoiceConfirmPostProcess(req, decryptedPayload) {
  let connection;
  try {
    logMessage(['Invoice Confirm PostProcess - Processing with new payment abstraction:', decryptedPayload]);
    
    connection = await projectDB();
    const paymentManager = new PaymentGatewayManager('stripe', connection);
    
    // Use the new payment abstraction for payment confirmation
    const result = await paymentManager.confirmPayment(decryptedPayload);
    
    logMessage(['Invoice Confirm PostProcess - Payment abstraction result:', result]);
    
    return result;
    
  } catch (error) {
    console.error('Invoice Confirm PostProcess Error:', error);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = invoiceConfirmPostProcess;