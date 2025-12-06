/* CRUD Objects for table: email_log */
        
      const parameters = require('./CRUD_parameters');
      global.CrudEmail_log_object = {
        versions: {
          versionData: [
            {
              "*": {
                steps: [
                  {
                  platform:
                    [
                      {                      
                        supported: ['*'],
                        config: {
                          features: {
                            multistep: false,
                            parameters: true,
                            pagination: true,
                          },
                          communication: {
                            encryption: {
                              platformEncryption: true,
                              accessToken: true
                            },
                          },
                          verification: {
                            otp: false,
                            accessToken: false,
                          }
                        }
                      }
                    ],
                    data: {
                      parameters: parameters,
                      apiInfo: {
                      
                        query: {
                        queryNature: { Add: "INSERT", Update: "UPDATE", View: "SELECT", Delete: "DELETE", List: "SELECT" },
                          preProcessFunction: [],
                          queryPayload: {
                            Add: async(req, decryptedPayload) => { return "INSERT INTO email_log (recipient_email, subject, content, created_by, updated_by) VALUES ({{emailLog_recipientEmail}}, {{emailLog_subject}}, {{emailLog_content}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                            Update: async(req, decryptedPayload) => { return "UPDATE email_log SET recipient_email = {{emailLog_recipientEmail}}, subject = {{emailLog_subject}}, content = {{emailLog_content}} WHERE email_id = {{id}}"},
                            List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, email_log.email_id as emailLog_id, email_log.email_id as id, email_log.email_id as emailLog_emailId,email_log.recipient_email as emailLog_recipientEmail,email_log.subject as emailLog_subject,email_log.content as emailLog_content,email_log.status as emailLog_status,email_log.created_at as emailLog_createdAt,email_log.updated_at as emailLog_updatedAt FROM email_log  Where email_log.status != 'inactive' "},
                            View: async(req, decryptedPayload) => { return "SELECT email_log.email_id as emailLog_id, email_log.email_id as id, email_log.email_id as emailLog_emailId,email_log.recipient_email as emailLog_recipientEmail,email_log.subject as emailLog_subject,email_log.content as emailLog_content,email_log.status as emailLog_status,email_log.created_at as emailLog_createdAt,email_log.updated_at as emailLog_updatedAt FROM email_log  WHERE email_id = {{id}} OR email_id IS NULL"},
                            Delete: async(req, decryptedPayload) => { return"UPDATE email_log SET status = 'inactive' WHERE email_id = {{id}}"},           
                            database: "securitydb"

                            ,
                          }
                        },
                        utilityFunctions: {
                          callbackFunction: null,
                          payloadFunction: [],
                          crudFunction: "crudApiGenerator"
                        },
                        postProcessFunction: null,
                      },
                      requestMetaData: {
                        requestMethod: { Add: "POST", View: "GET", Update: "PUT", Delete: "DELETE", List: "GET" },
                        permission: { Add: "add_email_log", View: "view_email_log", Update: "update_email_log", Delete: "delete_email_log", List: "list_email_log" },
                        providedPermissions: false,
                        pagination: { pageSize: 10 },
                      },
                    },
                    response: {
                      successMessage: "Email_log CRUD Hit successfully!",
                      errorMessage: "Failed to retrieve Email_log.",
                    },
                  },
                ],
              },
            },
          ],
        },
      };
      module.exports = {CrudEmail_log_object}