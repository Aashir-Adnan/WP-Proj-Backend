/* CRUD Objects for table: crash_log */
        
      const parameters = require('./CRUD_parameters');
      global.CrudCrash_log_object = {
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
                            Add: async(req, decryptedPayload) => { return "INSERT INTO crash_log (timestamp, error_message, stack_trace, created_by, updated_by) VALUES ({{crashLog_timestamp}}, {{crashLog_errorMessage}}, {{crashLog_stackTrace}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                            Update: async(req, decryptedPayload) => { return "UPDATE crash_log SET timestamp = {{crashLog_timestamp}}, error_message = {{crashLog_errorMessage}}, stack_trace = {{crashLog_stackTrace}} WHERE id = {{id}}"},
                            List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, crash_log.id as crashLog_id, crash_log.id as id, crash_log.id as crashLog_id,crash_log.timestamp as crashLog_timestamp,crash_log.error_message as crashLog_errorMessage,crash_log.stack_trace as crashLog_stackTrace,crash_log.created_at as crashLog_createdAt,crash_log.updated_at as crashLog_updatedAt,crash_log.status as crashLog_status FROM crash_log  Where crash_log.status != 'inactive' "},
                            View: async(req, decryptedPayload) => { return "SELECT crash_log.id as crashLog_id, crash_log.id as id, crash_log.id as crashLog_id,crash_log.timestamp as crashLog_timestamp,crash_log.error_message as crashLog_errorMessage,crash_log.stack_trace as crashLog_stackTrace,crash_log.created_at as crashLog_createdAt,crash_log.updated_at as crashLog_updatedAt,crash_log.status as crashLog_status FROM crash_log  WHERE id = {{id}} OR id IS NULL"},
                            Delete: async(req, decryptedPayload) => { return"UPDATE crash_log SET status = 'inactive' WHERE id = {{id}}"},           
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
                        permission: { Add: "add_crash_log", View: "view_crash_log", Update: "update_crash_log", Delete: "delete_crash_log", List: "list_crash_log" },
                        providedPermissions: false,
                        pagination: { pageSize: 10 },
                      },
                    },
                    response: {
                      successMessage: "Crash_log CRUD Hit successfully!",
                      errorMessage: "Failed to retrieve Crash_log.",
                    },
                  },
                ],
              },
            },
          ],
        },
      };
      module.exports = {CrudCrash_log_object}