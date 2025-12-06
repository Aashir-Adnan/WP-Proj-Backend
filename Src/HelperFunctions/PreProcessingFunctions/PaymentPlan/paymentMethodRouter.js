const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const { executeQuery } = require("../../../../Services/Integrations/Database/queryExecution");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");
const PaymentGatewayManager = require('../../../../Services/Integrations/Payments/PaymentGatewayManager');

async function paymentMethodRouter(req, decryptedPayload) {
  let connection;
  try {
    const { payment_method_id, plan_id, urdd_id, is_auto_renewal, subscription_id, is_renewal = false } = decryptedPayload;
    
    logMessage(["🔍 Payment Method Router - Starting:", { 
      payment_method_id, 
      plan_id, 
      urdd_id,
      is_auto_renewal: is_auto_renewal || false,
      subscription_id: subscription_id || 'none',
      is_renewal: is_renewal
    }]);
    
    if (!payment_method_id) {
      throw new Error("Payment method ID is required");
    }
    
    connection = await projectDB();
    
    try {
      // Get payment method details with auto_renewal_type
      const paymentMethodQuery = `
        SELECT 
          spm.id, 
          spm.name, 
          spm.provider_details, 
          spm.auto_renewal_type,
          spm.supported_currencies,
          upm.id as user_payment_method_id,
          upm.is_default,
          upm.is_active,
          upm.is_verified,
          upm.payment_details
        FROM user_payment_methods upm
        INNER JOIN supported_payment_methods spm ON upm.supported_payment_method_id = spm.id
        WHERE upm.id = ? 
          AND upm.urdd_id = ?
          AND upm.is_active = 1
          AND upm.is_verified = 1
          AND spm.is_active = 1
      `;
      
      const paymentMethod = await executeQuery(paymentMethodQuery, [payment_method_id, urdd_id], connection, false);
      
      if (!paymentMethod || paymentMethod.length === 0) {
        throw new Error(`Payment method with ID ${payment_method_id} not found or inactive`);
      }
      
      const selectedMethod = paymentMethod[0];
      logMessage(["Selected payment method:", selectedMethod]);
      
      // Validate currency compatibility (now use supported_payment_method_id from the result)
      await validatePaymentMethodForCurrency(selectedMethod.id, urdd_id, plan_id);
      
      // Differentiate between new subscription vs auto-renewal attempt
      const isActualAutoRenewal = is_auto_renewal && subscription_id;
      
      if (isActualAutoRenewal) {
        logMessage([`Processing AUTO-RENEWAL for existing subscription ${subscription_id}`]);
      } else {
        logMessage([`Processing NEW SUBSCRIPTION payment (even if auto_renew will be enabled)`]);
      }
      
      // NEW: Use Factory Pattern with Fallback to Existing Logic
      let paymentResult;
      
      try {
        // Try new factory approach first
        logMessage([`🔄 Trying Factory Pattern for ${selectedMethod.name}`]);
        
        // Get gateway configuration
        const gatewayConfig = PaymentGatewayFactory.getGatewayConfigTemplate(selectedMethod.name);
        const finalConfig = {
          ...gatewayConfig,
          ...selectedMethod.provider_details,
          name: selectedMethod.name,
          auto_renewal_type: selectedMethod.auto_renewal_type,
          supported_currencies: selectedMethod.supported_currencies
        };
        
        // Create gateway instance using factory
        const gateway = PaymentGatewayFactory.createGateway(selectedMethod.name, finalConfig);
        
        // Process payment using abstract interface
        const factoryResult = await gateway.processPayment({
          ...decryptedPayload,
          payment_method: selectedMethod.name,
          payment_method_details: selectedMethod,
          connection: connection
        });
        
        if (factoryResult.success) {
          logMessage([`✅ Factory Pattern succeeded for ${selectedMethod.name}`]);
          paymentResult = factoryResult.data;
        } else {
          throw new Error(`Factory pattern failed: ${factoryResult.error}`);
        }
        
      } catch (factoryError) {
        logMessage([`⚠️ Factory Pattern failed for ${selectedMethod.name}, falling back to existing logic:`, factoryError.message]);
        
        // FALLBACK: Always use PaymentGatewayManager for all payment methods
        logMessage([`Routing to Payment Gateway Manager for ${selectedMethod.name}`]);
        const paymentManager = new PaymentGatewayManager(selectedMethod.name.toLowerCase());
        paymentResult = await paymentManager.initiatePayment(connection, {
          urdd_id,
          plan_id,
          payment_method_id,
          amount: decryptedPayload.amount,
          gateway: selectedMethod.name.toLowerCase()
        });
      }
      
      // Set the payment_response in decryptedPayload for the postProcessFunction
      if (paymentResult && paymentResult.payment_response) {
        decryptedPayload.payment_response = paymentResult.payment_response;
        decryptedPayload.gateway_response = paymentResult.gateway_response;
        decryptedPayload.payment_method = selectedMethod.name;
        decryptedPayload.payment_method_id = selectedMethod.user_payment_method_id;
        decryptedPayload.gateway_subscription_id = paymentResult.gateway_subscription_id || null;
        logMessage([`✅ Payment result set in decryptedPayload:`, {
          payment_response: decryptedPayload.payment_response,
          payment_method: decryptedPayload.payment_method,
          payment_method_id: decryptedPayload.payment_method_id,
          gateway_subscription_id: decryptedPayload.gateway_subscription_id
        }]);
      } else {
        logMessage([`❌ No payment result to set in decryptedPayload`]);
      }
      
      // Return the payment result for the API response
      return paymentResult;
      
    } catch (error) {
      throw error;
    }
    
  } catch (error) {
    console.error("Payment Method Router Error:", error);
    throw new Error(`Payment routing failed: ${error.message}`);
  }
  // Note: Connection is released by the calling function (paymentPlanHandler)
}

// Currency validation function using supported_currencies
async function validatePaymentMethodForCurrency(paymentMethodId, urdd_id, plan_id) {
  const connection = await projectDB();
  
  try {
    // Get plan currency and payment method supported currencies
    const query = `
      SELECT 
        p.currency_id,
        c.code as plan_currency,
        spm.supported_currencies,
        spm.name as payment_method_name
      FROM plans p
      INNER JOIN currencies c ON p.currency_id = c.id
      CROSS JOIN supported_payment_methods spm
      WHERE p.id = ? AND spm.id = ?
    `;
    
    const result = await executeQuery(query, [plan_id, paymentMethodId], connection, false);
    
    if (!result || result.length === 0) {
      throw new Error('Plan or payment method not found');
    }
    
    const { plan_currency, supported_currencies, payment_method_name } = result[0];
    
    // Parse supported currencies (handle both JSON and string formats)
    let supportedCurrencies = [];
    
    try {
      supportedCurrencies = JSON.parse(supported_currencies || '[]');
    } catch (e) {
      // If parsing fails, treat as single currency
      supportedCurrencies = supported_currencies ? [supported_currencies] : [];
    }
    
    // Check if payment method supports plan currency
    const hasCurrencySupport = supportedCurrencies.includes(plan_currency);
    
    if (!hasCurrencySupport) {
      throw new Error(
        `Payment method ${payment_method_name} does not support currency: ${plan_currency}. ` +
        `Supported currencies: ${supportedCurrencies.join(', ')}`
      );
    }
    
    logMessage([`Currency compatibility validated for payment method ${payment_method_name} with currency ${plan_currency}`]);
    
  } finally {
    connection.release();
  }
}

// Webhook handler for gateway payments
async function handleWebhook(provider, webhookData) {
  try {
    logMessage([`Processing webhook for provider: ${provider}`]);
    
    // Try new factory approach first
    try {
      const gatewayConfig = PaymentGatewayFactory.getGatewayConfigTemplate(provider);
      const gateway = PaymentGatewayFactory.createGateway(provider, gatewayConfig);
      const result = await gateway.handleWebhook(webhookData);
      
      if (result.success) {
        logMessage([`✅ Factory Pattern webhook succeeded for ${provider}`]);
        return {
          success: true,
          result: result.data
        };
      } else {
        throw new Error(`Factory webhook failed: ${result.error}`);
      }
    } catch (factoryError) {
      logMessage([`⚠️ Factory Pattern webhook failed for ${provider}, falling back to existing logic:`, factoryError.message]);
      
      // FALLBACK: Use PaymentGatewayManager for webhook handling
      const paymentManager = new PaymentGatewayManager(provider.toLowerCase());
      const result = await paymentManager.processWebhook(connection, webhookData);
      
      return {
        success: true,
        result: result
      };
    }
    
  } catch (error) {
    console.error(`Webhook handling failed for ${provider}:`, error);
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = paymentMethodRouter;