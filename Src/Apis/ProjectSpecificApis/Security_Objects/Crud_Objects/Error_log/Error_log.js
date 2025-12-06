/* CRUD Objects for table: error_log */
        
      const parameters = require('./CRUD_parameters');
      global.CrudError_log_object = {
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
                            Add: async(req, decryptedPayload) => { return "INSERT INTO error_log (error_description, error_source, scc, created_by, updated_by) VALUES ({{errorLog_errorDescription}}, {{errorLog_errorSource}}, {{errorLog_scc}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                            Update: async(req, decryptedPayload) => { return "UPDATE error_log SET error_description = {{errorLog_errorDescription}}, error_source = {{errorLog_errorSource}}, scc = {{errorLog_scc}} WHERE id = {{id}}"},
                            List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, error_log.id as errorLog_id, error_log.id as id, error_log.id as errorLog_id,error_log.error_description as errorLog_errorDescription,error_log.error_source as errorLog_errorSource,error_log.created_at as errorLog_createdAt,error_log.updated_at as errorLog_updatedAt,error_log.status as errorLog_status,error_log.scc as errorLog_scc FROM error_log  Where error_log.status != 'inactive' "},
                            View: async(req, decryptedPayload) => { return "SELECT error_log.id as errorLog_id, error_log.id as id, error_log.id as errorLog_id,error_log.error_description as errorLog_errorDescription,error_log.error_source as errorLog_errorSource,error_log.created_at as errorLog_createdAt,error_log.updated_at as errorLog_updatedAt,error_log.status as errorLog_status,error_log.scc as errorLog_scc FROM error_log  WHERE id = {{id}} OR id IS NULL"},
                            Delete: async(req, decryptedPayload) => { return"UPDATE error_log SET status = 'inactive' WHERE id = {{id}}"},           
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
                        permission: { Add: "add_error_log", View: "view_error_log", Update: "update_error_log", Delete: "delete_error_log", List: "list_error_log" },
                        providedPermissions: false,
                        pagination: { pageSize: 10 },
                      },
                    },
                    response: {
                      successMessage: "Error_log CRUD Hit successfully!",
                      errorMessage: "Failed to retrieve Error_log.",
                    },
                  },
                ],
              },
            },
          ],
        },
      };
      module.exports = {CrudError_log_object}