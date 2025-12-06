const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const { executeQuery } = require('../../../../Services/Integrations/Database/queryExecution');
const { projectDB } = require('../../../../Services/Integrations/Database/projectDb');

/**
 * Get Subscriptions PostProcessing Function
 * Handles getting user subscriptions (replicates route logic)
 */
async function getSubscriptionsPostProcess(req, decryptedPayload) {
  let connection;
  try {
    const { urdd_id, status } = decryptedPayload;
    
    logMessage(['Get Subscriptions PostProcess - Processing:', { urdd_id, status }]);
    
    connection = await projectDB();
    
    let query = `
      SELECT 
        aps.*,
        p.name as plan_name,
        p.price,
        p.duration_type,
        p.services,
        c.code as currency_code
      FROM application_subscriptions aps
      JOIN plans p ON aps.plan_id = p.id
      LEFT JOIN currencies c ON p.currency_id = c.id
      WHERE aps.urdd_id = ?
    `;
    
    let params = [urdd_id];
    
    if (status === 'active') {
      query += ' AND aps.status = ?';
      params.push('active');
    } else if (status === 'inactive') {
      query += ' AND aps.status IN (?, ?, ?)';
      params.push('inactive', 'cancelled', 'expired');
    }
    
    query += ' ORDER BY aps.id DESC';
    
    const subscriptions = await executeQuery(query, params, connection, false);
    
    const result = {
      success: true,
      subscriptions: subscriptions.map(sub => ({
        ...sub,
        services: JSON.parse(sub.services || '{}')
      }))
    };
    
    logMessage(['Get Subscriptions PostProcess - Result:', result]);
    
    return result;
    
  } catch (error) {
    console.error('Get Subscriptions PostProcess Error:', error);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = getSubscriptionsPostProcess;
