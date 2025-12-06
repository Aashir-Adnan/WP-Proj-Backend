const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const { projectDB } = require('../../../../Services/Integrations/Database/projectDb');
const { executeQuery } = require('../../../../Services/Integrations/Database/queryExecution');

async function userPaymentMethodsCrudPreProcess(req, decryptedPayload) {
    let connection;
    
    try {
        logMessage(["=== USER PAYMENT METHODS PREPROCESSOR DEBUG ==="]);
        logMessage(["User Payment Methods CRUD Preprocessor - Input payload:", JSON.stringify(decryptedPayload, null, 2)]);
        logMessage(["Request method:", req.method]);
        logMessage(["Request URL:", req.url]);
        
        const { 
            userPaymentMethods_urddId,
            payment_method,
            region,
            currency,
            mobile_number,
            account_name 
        } = decryptedPayload;
        
        logMessage(["Extracted fields:"]);
        logMessage(["- userPaymentMethods_urddId:", userPaymentMethods_urddId]);
        logMessage(["- payment_method:", payment_method]);
        logMessage(["- region:", region]);
        logMessage(["- currency:", currency]);
        logMessage(["- mobile_number:", mobile_number]);
        logMessage(["- account_name:", account_name]);
        
        // If supported_payment_method_id is already provided, still need to set other required fields
        if (decryptedPayload.userPaymentMethods_supportedPaymentMethodId) {
            logMessage(["supported_payment_method_id already provided, but still need to set other required fields"]);
            
            // Create payment_details JSON object from individual fields
            const paymentDetails = {};
            
            if (mobile_number) paymentDetails.mobile_number = mobile_number;
            if (account_name) paymentDetails.account_name = account_name;
            if (region) paymentDetails.region = region;
            if (currency) paymentDetails.currency = currency;
            
            logMessage(["Created payment details object:", JSON.stringify(paymentDetails, null, 2)]);
            
            // Set payment_details and other required fields
            decryptedPayload.userPaymentMethods_paymentDetails = JSON.stringify(paymentDetails);
            
            // Set default values for required fields if not already set
            if (decryptedPayload.userPaymentMethods_isVerified === undefined) {
                decryptedPayload.userPaymentMethods_isVerified = 0;  // Needs verification
            }
            if (decryptedPayload.userPaymentMethods_isActive === undefined) {
                decryptedPayload.userPaymentMethods_isActive = 1;    // Active by default
            }
            if (decryptedPayload.userPaymentMethods_isDefault === undefined) {
                decryptedPayload.userPaymentMethods_isDefault = 0;   // Not default by default
            }
            if (decryptedPayload.userPaymentMethods_verificationStatus === undefined) {
                decryptedPayload.userPaymentMethods_verificationStatus = 'pending';
            }
            
            logMessage(["Final payload after setting required fields:", JSON.stringify(decryptedPayload, null, 2)]);
            logMessage(["=== END USER PAYMENT METHODS PREPROCESSOR DEBUG ==="]);
            return;
        }
        
        // If payment_method is provided, look up the supported_payment_method_id
        if (payment_method) {
            logMessage(["Payment method provided, looking up supported_payment_method_id for:", payment_method]);
            connection = await projectDB();
            
            // Look up supported payment method ID by name
            const paymentMethodQuery = `
                SELECT id, name 
                FROM supported_payment_methods 
                WHERE name = ? AND is_active = 1
            `;
            
            logMessage(["Executing payment method lookup query:", paymentMethodQuery]);
            logMessage(["Query parameters:", [payment_method]]);
            
            const paymentMethodResult = await executeQuery(paymentMethodQuery, [payment_method], connection, false);
            logMessage(["Payment method lookup result:", JSON.stringify(paymentMethodResult, null, 2)]);
            
            if (!paymentMethodResult || paymentMethodResult.length === 0) {
                console.error(`Payment method '${payment_method}' not found or inactive`);
                throw new Error(`Payment method '${payment_method}' not found or inactive`);
            }
            
            const supportedPaymentMethodId = paymentMethodResult[0].id;
            logMessage(["Found supported payment method ID:", supportedPaymentMethodId]);
            
            // Create payment_details JSON object from individual fields
            const paymentDetails = {};
            
            if (mobile_number) paymentDetails.mobile_number = mobile_number;
            if (account_name) paymentDetails.account_name = account_name;
            if (region) paymentDetails.region = region;
            if (currency) paymentDetails.currency = currency;
            
            logMessage(["Created payment details object:", JSON.stringify(paymentDetails, null, 2)]);
            
            // Map to the expected field names for the CRUD operation
            decryptedPayload.userPaymentMethods_supportedPaymentMethodId = supportedPaymentMethodId;
            decryptedPayload.userPaymentMethods_paymentDetails = JSON.stringify(paymentDetails);
            
            // Set default values for required fields
            decryptedPayload.userPaymentMethods_isVerified = 0;  // Needs verification
            decryptedPayload.userPaymentMethods_isActive = 1;    // Active by default
            decryptedPayload.userPaymentMethods_isDefault = 0;   // Not default by default
            decryptedPayload.userPaymentMethods_verificationStatus = 'pending';
            
            logMessage(["Final transformed payload:", JSON.stringify(decryptedPayload, null, 2)]);
            logMessage(["=== END USER PAYMENT METHODS PREPROCESSOR DEBUG ==="]);
        } else {
            logMessage(["No payment_method provided in payload - this may cause issues if supported_payment_method_id is not provided"]);
            logMessage(["Available fields in payload:", Object.keys(decryptedPayload)]);
        }
        
    } catch (error) {
        console.error('=== ERROR IN USER PAYMENT METHODS PREPROCESSOR ===');
        console.error('Error details:', error);
        console.error('Stack trace:', error.stack);
        console.error('=== END ERROR DEBUG ===');
        throw new Error(`Preprocessing failed: ${error.message}`);
    } finally {
        if (connection) {
            connection.release();
        }
    }
}

module.exports = userPaymentMethodsCrudPreProcess;
