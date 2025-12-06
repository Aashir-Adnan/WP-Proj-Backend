const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog.js");
/**
 * Invoice Initiate KuickPay PreProcessing Function
 * Validates and extracts payment request data for KuickPay
 * Matches old code pattern: extracts from decryptedPayload.body and flattens to top level
 */
async function invoiceInitiateKuickPayPreProcess(req, decryptedPayload) {
  try {
    logMessage(['KuickPay Invoice Initiate PreProcess - Starting with payload:', decryptedPayload]);

    // Extract from both decryptedPayload.body (encrypted) and decryptedPayload (unencrypted) - matching old code pattern
    const payload = decryptedPayload?.body || decryptedPayload;

    // Resolve URDD and other fields from multiple sources (matching old code lines 19-33)
    const urdd_id =
      payload?.urdd_id ||
      decryptedPayload?.actionPerformerURDD ||
      req?.body?.actionPerformerURDD ||
      req?.query?.actionPerformerURDD ||
      req?.user?.urdd_id ||
      null;

    const plan_id = payload?.plan_id ?? req?.body?.plan_id ?? null;
    const amount = payload?.amount ?? req?.body?.amount ?? null;
    // Accept multiple aliases from frontend and normalize to payment_method_id
    const rawPmId =
      (payload?.payment_method_id ?? null) ??
      (payload?.database_payment_method_id ?? null) ??
      (payload?.databasePaymentMethodId ?? null) ??
      (payload?.paymentMethodId ?? null) ??
      (req?.body?.payment_method_id ?? null) ??
      (req?.body?.database_payment_method_id ?? null) ??
      (req?.body?.databasePaymentMethodId ?? null) ??
      (req?.body?.paymentMethodId ?? null);
    const payment_method_id = rawPmId;
    const currency = payload?.currency ?? req?.body?.currency ?? 'PKR';
    const renewal_subscription_id = payload?.renewal_subscription_id ?? req?.body?.renewal_subscription_id ?? null;

    logMessage(["[KP Initiate] resolved urdd_id:", urdd_id, "plan:", plan_id, "pm:", payment_method_id]);

    // Validate required fields (matching old code line 38)
    if (!urdd_id || !plan_id || !amount || !payment_method_id) {
      throw new Error('Missing required fields: urdd_id, plan_id, amount, payment_method_id');
    }

    // Validate amount (matching old code line 43)
    if (amount <= 0) {
      throw new Error('Invalid amount. Amount must be greater than 0');
    }

    // FLATTEN: Copy values from payload to decryptedPayload top level so post-processor can find them
    // Convert string numbers to actual numbers (matching old code behavior)
    const numericFields = ['urdd_id', 'plan_id', 'amount', 'renewal_subscription_id'];
    
    numericFields.forEach(key => {
      const value = payload[key];
      if (value !== undefined && value !== null) {
        const numValue = Number(value);
        decryptedPayload[key] = isNaN(numValue) ? value : numValue;
      }
    });

    // Normalize payment_method_id and convert to number
    if (rawPmId !== undefined && rawPmId !== null) {
      const pmNum = Number(rawPmId);
      decryptedPayload.payment_method_id = isNaN(pmNum) ? rawPmId : pmNum;
    }

    // Copy non-numeric fields
    ['currency'].forEach(key => {
      if (payload[key] !== undefined && payload[key] !== null) {
        decryptedPayload[key] = payload[key];
      }
    });

    // Also copy urdd_id if resolved from multiple sources
    if (urdd_id) {
      const numUrddId = Number(urdd_id);
      decryptedPayload.urdd_id = isNaN(numUrddId) ? urdd_id : numUrddId;
    }

    logMessage(['KuickPay Invoice Initiate PreProcess - Validated and flattened payload:', {
      urdd_id: decryptedPayload.urdd_id,
      plan_id: decryptedPayload.plan_id,
      payment_method_id: decryptedPayload.payment_method_id,
      amount: decryptedPayload.amount,
      currency: decryptedPayload.currency,
      renewal_subscription_id: decryptedPayload.renewal_subscription_id
    }]);

    // Return success - the flattened values are now in decryptedPayload for post-processor
    return { success: true, message: 'KuickPay payment validation passed' };

  } catch (error) {
    console.error('KuickPay Invoice Initiate PreProcess Error:', error);
    throw error;
  }
}

module.exports = invoiceInitiateKuickPayPreProcess;

