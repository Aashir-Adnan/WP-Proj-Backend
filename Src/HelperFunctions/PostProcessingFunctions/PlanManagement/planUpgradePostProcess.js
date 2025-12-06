const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const PaymentGatewayManager = require("../../../../Services/Integrations/Payments/PaymentGatewayManager");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");

/**
 * Plan Upgrade PostProcessing Function
 * Uses the new payment abstraction for unified processing
 */
async function planUpgradePostProcess(req, decryptedPayload) {
  let connection;
  try {
    logMessage(['Plan Upgrade PostProcess - Processing with new payment abstraction:', decryptedPayload]);
    
    connection = await projectDB();
    const paymentManager = new PaymentGatewayManager('stripe', connection);
    
    // Use the new payment abstraction for upgrade processing
    const result = await paymentManager.initiatePayment({
      ...decryptedPayload,
      action: 'initiate_payment',
      is_upgrade: true
    });
    
    logMessage(['Plan Upgrade PostProcess - Payment abstraction result:', result]);
    
    return result;
    
  } catch (error) {
    console.error('Plan Upgrade PostProcess Error:', error);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = planUpgradePostProcess;