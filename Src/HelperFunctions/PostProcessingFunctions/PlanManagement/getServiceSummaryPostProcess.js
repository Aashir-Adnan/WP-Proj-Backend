const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const { executeQuery } = require('../../../../Services/Integrations/Database/queryExecution');
const { projectDB } = require('../../../../Services/Integrations/Database/projectDb');

/**
 * Get Service Summary PostProcessing Function
 * Handles getting service usage summary (replicates route logic)
 */
async function getServiceSummaryPostProcess(req, decryptedPayload) {
  let connection;
  try {
    const { urdd_id } = decryptedPayload;
    
    logMessage(['Get Service Summary PostProcess - Processing:', { urdd_id }]);
    
    connection = await projectDB();
    
    // Get all active subscriptions with service details
    const subscriptionsQuery = `
      SELECT 
        aps.id as subscription_id,
        aps.plan_id,
        p.name as plan_name,
        p.services,
        sr.credits_given,
        sr.credits_used,
        (sr.credits_given - sr.credits_used) as remaining_credits
      FROM application_subscriptions aps
      JOIN plans p ON aps.plan_id = p.id
      LEFT JOIN subscription_renewal sr ON aps.id = sr.subscription_id
      WHERE aps.urdd_id = ? AND aps.status = 'active'
      ORDER BY aps.id DESC
    `;
    
    const subscriptions = await executeQuery(subscriptionsQuery, [urdd_id], connection, false);
    
    // Get service usage counts
    const usageQuery = `
      SELECT 
        JSON_EXTRACT(metadata, '$.service') as service_name,
        COUNT(*) as usage_count
      FROM subscription_utilization_logs
      WHERE subscription_renewal_id IN (
        SELECT sr.id FROM subscription_renewal sr
        JOIN application_subscriptions aps ON sr.subscription_id = aps.id
        WHERE aps.urdd_id = ? AND aps.status = 'active'
      )
      AND usage_type NOT IN ('one_time_purchase', 'downgrade_action')
      GROUP BY JSON_EXTRACT(metadata, '$.service')
    `;
    
    const usageCounts = await executeQuery(usageQuery, [urdd_id], connection, false);
    
    // Process results
    const serviceSummary = subscriptions.map(sub => {
      const services = JSON.parse(sub.services || '{}');
      const serviceDetails = {};
      
      Object.entries(services).forEach(([serviceName, config]) => {
        const usage = usageCounts.find(u => u.service_name === serviceName);
        const currentUsage = usage ? usage.usage_count : 0;
        
        serviceDetails[serviceName] = {
          type: config.type,
          credits_per_use: config.credits_per_use || 0,
          count_cap: config.count_cap || null,
          current_usage: currentUsage,
          count_remaining: config.count_cap ? Math.max(0, config.count_cap - currentUsage) : null,
          enabled: config.enabled || true
        };
      });
      
      return {
        subscription_id: sub.subscription_id,
        plan_id: sub.plan_id,
        plan_name: sub.plan_name,
        total_credits: sub.credits_given || 0,
        used_credits: sub.credits_used || 0,
        remaining_credits: sub.remaining_credits || 0,
        services: serviceDetails
      };
    });
    
    const result = {
      success: true,
      service_summary: serviceSummary
    };
    
    logMessage(['Get Service Summary PostProcess - Result:', result]);
    
    return result;
    
  } catch (error) {
    console.error('Get Service Summary PostProcess Error:', error);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = getServiceSummaryPostProcess;
