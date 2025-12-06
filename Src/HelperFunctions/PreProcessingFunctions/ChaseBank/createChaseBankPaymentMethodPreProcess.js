const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Chase Bank Payment Method PreProcessing Function
 * Validates card data, creates customer and payment profiles in Authorize.net
 * Matches old code: creates both profiles in preprocessor, stores IDs for post-processor
 */
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");
const { executeQuery } = require("../../../../Services/Integrations/Database/queryExecution");
const ChaseBankGateway = require("../../../../Services/Integrations/Payments/implementations/ChaseBankGateway");
const chaseBankConfig = require("../../../../Services/Integrations/Payments/config/chaseBank.config");

async function createChaseBankPaymentMethodPreProcess(req, decryptedPayload) {
  let connection;
  try {
    logMessage(['Chase Bank Payment Method PreProcess - Starting with payload:', decryptedPayload]);

    // Extract from both decryptedPayload.body (encrypted) and decryptedPayload (unencrypted)
    const payload = decryptedPayload?.body || decryptedPayload;

    const {
      urdd_id,
      opaqueData,
      card_number,
      expiry_month,
      expiry_year,
      cvv,
      billing_address = {},
      is_default = false
    } = payload;

    // Resolve URDD from multiple sources
    const resolved_urdd_id =
      urdd_id ||
      decryptedPayload?.actionPerformerURDD ||
      req?.body?.actionPerformerURDD ||
      req?.query?.actionPerformerURDD ||
      req?.user?.urdd_id ||
      null;

    logMessage(["[ChaseBank CreatePM] resolved urdd_id:", resolved_urdd_id, "hasOpaqueData:", !!opaqueData]);

    // Validate required fields
    if (!resolved_urdd_id) {
      throw new Error("URDD ID is required");
    }

    // Check if using Accept.js tokenized data or raw card data
    const isAcceptJsData = opaqueData && opaqueData.dataDescriptor && opaqueData.dataValue;
    
    if (!isAcceptJsData) {
      if (!card_number) throw new Error("Card number is required");
      if (!expiry_month || !expiry_year) throw new Error("Card expiry date is required");
      if (!cvv) throw new Error("CVV is required");
    }

    // Validate billing address
    const requiredBillingFields = ['first_name', 'last_name', 'address', 'city', 'state', 'zip', 'country'];
    for (const field of requiredBillingFields) {
      if (!billing_address[field] || (typeof billing_address[field] === 'string' && billing_address[field].trim() === '')) {
        throw new Error(`Missing required billing field: ${field}`);
      }
    }

    // Get database connection
    connection = await projectDB();

    try {
      // Get user information (matching old code lines 73-86)
      const userQuery = `
        SELECT u.*, urdd.user_role_designation_department_id, urdd.status as urdd_status
        FROM users u
        JOIN user_roles_designations_department urdd ON urdd.user_id = u.user_id
        WHERE urdd.user_role_designation_department_id = ?
        LIMIT 1
      `;
      
      const userResult = await executeQuery(userQuery, [resolved_urdd_id], connection, false);
      if (userResult.length === 0) {
        throw new Error('User not found');
      }
      const user = userResult[0];

      // Check if Chase Bank payment method already exists (matching old code lines 88-99)
      const existingMethodQuery = `
        SELECT upm.*, spm.name as payment_method_name
        FROM user_payment_methods upm
        JOIN supported_payment_methods spm ON upm.supported_payment_method_id = spm.id
        WHERE upm.urdd_id = ? AND LOWER(TRIM(spm.name)) LIKE '%chase%' AND upm.is_active = 1
      `;
      
      const existingMethods = await executeQuery(existingMethodQuery, [resolved_urdd_id], connection, false);
      if (existingMethods.length > 0) {
        throw new Error('Chase Bank payment method already exists for this user');
      }

      // Get Chase Bank payment method ID from supported_payment_methods (matching old code lines 102-120)
      const paymentMethodQuery = `
        SELECT id
        FROM supported_payment_methods
        WHERE (is_active = true OR is_active = 1)
        AND (
          LOWER(TRIM(name)) = 'chase bank'
          OR LOWER(TRIM(name)) = 'chase'
          OR LOWER(TRIM(name)) = 'chasebank'
          OR LOWER(TRIM(name)) LIKE '%chase%'
        )
        LIMIT 1
      `;
      
      const paymentMethodResult = await executeQuery(paymentMethodQuery, [], connection, false);
      if (paymentMethodResult.length === 0) {
        throw new Error('Chase Bank payment method not configured in system');
      }
      const chaseBankMethodId = paymentMethodResult[0].id;

      // Initialize Chase Bank Gateway (using payments folder abstraction)
      const config = chaseBankConfig.chaseBank || {};
      const chaseBankGateway = new ChaseBankGateway(config);

      // Prepare card data (matching old code lines 126-150)
      let cardData;
      if (isAcceptJsData) {
        cardData = {
          opaqueData: {
            dataDescriptor: opaqueData.dataDescriptor,
            dataValue: opaqueData.dataValue
          }
        };
        logMessage(["Using Accept.js tokenized data for payment method creation"]);
      } else {
        cardData = {
          cardNumber: card_number.replace(/\s/g, ''),
          expirationDate: `${expiry_year}-${expiry_month.padStart(2, '0')}`,
          cardCode: cvv
        };
        logMessage(["Using raw card data for payment method creation (legacy mode)"]);
      }

      // Create Customer Profile in Authorize.net (matching old code lines 157-167)
      logMessage(["Creating Customer Profile in Authorize.net..."]);
      const customerResult = await chaseBankGateway.createCustomer({
        email: user.email,
        first_name: user.first_name || 'Customer',
        last_name: user.last_name || 'User',
        urdd_id: resolved_urdd_id
      });

      if (!customerResult.success) {
        throw new Error(`Failed to create customer profile: ${customerResult.message}`);
      }

      // Create Payment Profile in Authorize.net (matching old code lines 169-180)
      logMessage(["Creating Payment Profile in Authorize.net..."]);
      const paymentProfileResult = await chaseBankGateway.createPaymentProfile({
        customerId: customerResult.customer_id,
        cardData: cardData,
        billingAddress: billing_address
      });

      if (!paymentProfileResult.success) {
        throw new Error(`Failed to create payment profile: ${paymentProfileResult.message}`);
      }

      // Prepare payment details JSON for database storage (matching old code lines 183-209)
      const paymentDetails = {
        chase_customer_profile_id: customerResult.customer_id,
        chase_payment_profile_id: paymentProfileResult.payment_profile_id,
        billing_address: billing_address,
        created_at: new Date().toISOString(),
        provider: 'chase_bank',
        verification_required: false,
        payment_method_type: isAcceptJsData ? 'accept_js_tokenized' : 'raw_card_data'
      };

      // Add card-specific details based on data type
      if (isAcceptJsData) {
        paymentDetails.accept_js_data = {
          dataDescriptor: opaqueData.dataDescriptor,
          tokenized: true
        };
        paymentDetails.card_last_four = '****';
        paymentDetails.card_brand = 'Unknown';
      } else {
        paymentDetails.card_last_four = cardData.cardNumber.slice(-4);
        paymentDetails.card_brand = 'Unknown';
        paymentDetails.expiry_month = expiry_month;
        paymentDetails.expiry_year = expiry_year;
      }

      // Add payment method data to payload for post-processor (matching old code lines 211-218)
      const targetPayload = decryptedPayload.body || decryptedPayload;
      targetPayload.chase_bank_method_id = chaseBankMethodId;
      targetPayload.payment_details = paymentDetails;
      targetPayload.user_email = user.email;
      targetPayload.user_name = `${user.first_name} ${user.last_name}`;
      targetPayload.urdd_id = resolved_urdd_id;
      targetPayload.is_default = is_default;

      // Also flatten to top level for post-processor
      decryptedPayload.urdd_id = resolved_urdd_id;
      decryptedPayload.chase_bank_method_id = chaseBankMethodId;
      decryptedPayload.payment_details = paymentDetails;
      decryptedPayload.user_email = user.email;
      decryptedPayload.user_name = `${user.first_name} ${user.last_name}`;
      decryptedPayload.is_default = is_default;

      logMessage(['Chase Bank Payment Method PreProcess - Validation completed successfully']);
      
      return {
        success: true,
        message: 'Chase Bank payment method validation completed',
        data: {
          customer_profile_id: customerResult.customer_id,
          payment_profile_id: paymentProfileResult.payment_profile_id,
          card_last_four: paymentDetails.card_last_four,
          card_brand: paymentDetails.card_brand
        }
      };

    } finally {
      if (connection) {
        connection.release();
      }
    }

  } catch (error) {
    console.error('Chase Bank Payment Method PreProcess Error:', error);
    throw error;
  }
}

module.exports = createChaseBankPaymentMethodPreProcess;

