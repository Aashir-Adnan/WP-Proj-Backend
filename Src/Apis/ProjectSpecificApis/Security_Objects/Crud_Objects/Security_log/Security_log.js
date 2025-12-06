/* CRUD Objects for table: security_log */
        
      const parameters = require('./CRUD_parameters');
      global.CrudSecurity_log_object = {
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
                            Add: async(req, decryptedPayload) => { return "INSERT INTO security_log (event_type, ip_address, user_agent, method, url, headers, request_body, query_params, status_code, timestamp, reason, additional_info, created_by, updated_by) VALUES ({{securityLog_eventType}}, {{securityLog_ipAddress}}, {{securityLog_userAgent}}, {{securityLog_method}}, {{securityLog_url}}, {{securityLog_headers}}, {{securityLog_requestBody}}, {{securityLog_queryParams}}, {{securityLog_statusCode}}, {{securityLog_timestamp}}, {{securityLog_reason}}, {{securityLog_additionalInfo}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                            Update: async(req, decryptedPayload) => { return "UPDATE security_log SET event_type = {{securityLog_eventType}}, ip_address = {{securityLog_ipAddress}}, user_agent = {{securityLog_userAgent}}, method = {{securityLog_method}}, url = {{securityLog_url}}, headers = {{securityLog_headers}}, request_body = {{securityLog_requestBody}}, query_params = {{securityLog_queryParams}}, status_code = {{securityLog_statusCode}}, timestamp = {{securityLog_timestamp}}, reason = {{securityLog_reason}}, additional_info = {{securityLog_additionalInfo}} WHERE log_id = {{id}}"},
                            List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, security_log.log_id as securityLog_id, security_log.log_id as id, security_log.log_id as securityLog_logId,security_log.event_type as securityLog_eventType,security_log.ip_address as securityLog_ipAddress,security_log.user_agent as securityLog_userAgent,security_log.method as securityLog_method,security_log.url as securityLog_url,security_log.headers as securityLog_headers,security_log.request_body as securityLog_requestBody,security_log.query_params as securityLog_queryParams,security_log.status_code as securityLog_statusCode,security_log.timestamp as securityLog_timestamp,security_log.reason as securityLog_reason,security_log.additional_info as securityLog_additionalInfo,security_log.status as securityLog_status,security_log.created_at as securityLog_createdAt,security_log.updated_at as securityLog_updatedAt FROM security_log  Where security_log.status != 'inactive' "},
                            View: async(req, decryptedPayload) => { return "SELECT security_log.log_id as securityLog_id, security_log.log_id as id, security_log.log_id as securityLog_logId,security_log.event_type as securityLog_eventType,security_log.ip_address as securityLog_ipAddress,security_log.user_agent as securityLog_userAgent,security_log.method as securityLog_method,security_log.url as securityLog_url,security_log.headers as securityLog_headers,security_log.request_body as securityLog_requestBody,security_log.query_params as securityLog_queryParams,security_log.status_code as securityLog_statusCode,security_log.timestamp as securityLog_timestamp,security_log.reason as securityLog_reason,security_log.additional_info as securityLog_additionalInfo,security_log.status as securityLog_status,security_log.created_at as securityLog_createdAt,security_log.updated_at as securityLog_updatedAt FROM security_log  WHERE log_id = {{id}} OR log_id IS NULL"},
                            Delete: async(req, decryptedPayload) => { return"UPDATE security_log SET status = 'inactive' WHERE log_id = {{id}}"},           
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
                        permission: { Add: "add_security_log", View: "view_security_log", Update: "update_security_log", Delete: "delete_security_log", List: "list_security_log" },
                        providedPermissions: false,
                        pagination: { pageSize: 10 },
                      },
                    },
                    response: {
                      successMessage: "Security_log CRUD Hit successfully!",
                      errorMessage: "Failed to retrieve Security_log.",
                    },
                  },
                ],
              },
            },
          ],
        },
      };
      module.exports = {CrudSecurity_log_object}