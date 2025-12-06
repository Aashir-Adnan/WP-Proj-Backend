const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const { executeQuery } = require("../../../../Services/Integrations/Database/queryExecution");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");
const PaymentGatewayManager = require("../../../../Services/Integrations/Payments/PaymentGatewayManager");

/**
 * Plan CRUD Post-Processor
 * Automatically creates Stripe products/prices when plans are created/updated
 * Only for regions that support Stripe (non-Pakistan regions)
 */
async function planCrudPostProcessor(req, decryptedPayload) {
  let connection;

  try {
    connection = await projectDB();
    
    // Extract operation type and query result from decryptedPayload
    const operationType = req.method === 'POST' ? 'Add' : 
                         req.method === 'PUT' ? 'Update' : 
                         req.method === 'DELETE' ? 'Delete' : 'Unknown';
    
    const queryResult = decryptedPayload.objectResolverOutput;
    
    logMessage(["Plan CRUD Post-Processor - Processing:", {
      operation: operationType,
      payload: decryptedPayload,
      queryResult: queryResult
    }]);

    // For non-CREATE/UPDATE operations, return standard format
    if (operationType !== 'Add' && operationType !== 'Update') {
      return {
        return: queryResult,
        total_count: queryResult?.length || 0
      };
    }

    // Get plan details
    let planId;
    if (operationType === 'Add') {
      planId = queryResult.insertId;
    } else {
      planId = decryptedPayload.id;
    }

    if (!planId) {
      throw new Error("Plan ID not found for post-processing");
    }

    // Fetch the plan details
    const planQuery = `
      SELECT id, name, duration_type, ai_credits_amount, currency_id, 
             services, price, region, is_active, is_public, is_auto_renewable, plan_config
      FROM plans 
      WHERE id = ?
    `;
    
    const planResult = await executeQuery(planQuery, [planId], connection, false);
    
    if (!planResult || planResult.length === 0) {
      throw new Error(`Plan with ID ${planId} not found or inactive`);
    }

    const plan = planResult[0];
    logMessage(["Processing plan:", plan.name, "Region:", plan.region]);

    //  Check if region supports Stripe 
    let regionData = [];
    try {
      regionData = plan.region ? JSON.parse(plan.region) : [];
    } catch (error) {
      logMessage(["Region data is not JSON, treating as string:", plan.region]);
      regionData = plan.region ? [plan.region] : [];
    }

    // Check if any region is NOT Pakistan
    const hasNonPakistanRegion = regionData.some(region => 
      region.toLowerCase() !== 'pakistan' && 
      region.toLowerCase() !== 'pk' &&
      region.toLowerCase() !== 'pak'
    );

    if (!hasNonPakistanRegion) {
      logMessage(["Plan is only for Pakistan - skipping Stripe sync"]);
      return {
        return: queryResult,
        total_count: queryResult?.length || 0,
        success: true,
        message: "Plan is Pakistan-only, Stripe sync skipped",
        stripe_sync: false,
        plan_id: planId
      };
    }

    //  CREATE/UPDATE STRIPE PRODUCT & PRICE
    logMessage(["Creating/updating Stripe product for plan:", plan.name]);
    
    const paymentManager = new PaymentGatewayManager('stripe');
    
    // Parse existing plan_config
    let planConfig = {};
    try {
      planConfig = plan.plan_config ? JSON.parse(plan.plan_config) : {};
    } catch (error) {
      logMessage(["Invalid plan_config JSON, creating new:", error.message]);
      planConfig = {};
    }

    // Prepare plan data for Stripe
    const planData = {
      id: planId,
      name: plan.name,
      description: `${plan.name} - ${plan.duration_type || 'one-time'} plan`,
      duration_type: plan.duration_type,
      price: plan.price,
      currency: 'usd', // Default to USD for international plans
      services: plan.services,
      ai_credits_amount: plan.ai_credits_amount,
      metadata: {
        plan_id: planId.toString(),
        region: JSON.stringify(regionData),
        created_from: 'backend_crud'
      }
    };

    // Create/update Stripe product and price
    const stripeResult = await paymentManager.createOrGetProductAndPrice(connection, planData);
    
    if (!stripeResult.success) {
      throw new Error(`Stripe sync failed: ${stripeResult.error}`);
    }

    //  UPDATE PLAN_CONFIG WITH STRIPE DATA
    const updatedPlanConfig = {
      ...planConfig,
      stripe: {
        product_id: stripeResult.product_id,
        price_id: stripeResult.price_id,
        created_at: new Date().toISOString(),
        last_updated: new Date().toISOString(),
        currency: 'usd',
        status: 'active'
      }
    };

    // Update the plan with Stripe information
    const updateQuery = `
      UPDATE plans 
      SET plan_config = ?
      WHERE id = ?
    `;
    
    await executeQuery(updateQuery, [
      JSON.stringify(updatedPlanConfig),
      planId
    ], connection, false);

    logMessage(["✅ Plan Stripe sync completed:", {
      plan_id: planId,
      stripe_product_id: stripeResult.product_id,
      stripe_price_id: stripeResult.price_id
    }]);

    return {
      return: queryResult,
      total_count: queryResult?.length || 0,
      success: true,
      message: "Plan created/updated and synced with Stripe successfully",
      stripe_sync: true,
      plan_id: planId,
      stripe_data: {
        product_id: stripeResult.product_id,
        price_id: stripeResult.price_id
      }
    };

  } catch (error) {
    console.error("Plan CRUD Post-Processor Error:", error);
    
    // Don't fail the main operation if Stripe sync fails
    return {
      return: decryptedPayload.objectResolverOutput,
      total_count: decryptedPayload.objectResolverOutput?.length || 0,
      success: true, // Still return success to not break plan creation
      message: `Plan saved but Stripe sync failed: ${error.message}`,
      stripe_sync: false,
      error: error.message
    };
    
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = { planCrudPostProcessor };
