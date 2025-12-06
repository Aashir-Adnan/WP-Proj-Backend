const { executeQuery } = require("../../../Services/Integrations/Database/queryExecution");
const { projectDB } = require("../../../Services/Integrations/Database/projectDb");
const sendRegistrationEmail = require("../../../Services/SysFunctions/sendRegistrationEmail");

async function sendNotification(urdd_id, title, message) {
  let connection;
  try {
    connection = await projectDB();
    const query = `
      INSERT INTO notifications (
        notification_title,
        notification_message,
        sent_to_user_role_designation_department_id,
        status,
        created_by,
        updated_by
      ) VALUES (?, ?, ?, 'active', 'system', 'system')
    `;
    await executeQuery(query, [title, message, urdd_id], connection, false);
    return true;
  } catch (e) {
    console.error('Notification send failed:', e.message);
    return false;
  } finally {
    if (connection) connection.release?.();
  }
}
async function sendEmailSimple(toEmail, subject, html) {
  try {
    if (!toEmail) return { success: false, error: 'missing_recipient' };
    const res = await sendRegistrationEmail(toEmail, subject, html);
    return res;
  } catch (e) {
    console.error('Email send failed:', e.message);
    return { success: false, error: e.message };
  }
}

module.exports = { sendNotification, sendEmailSimple };


