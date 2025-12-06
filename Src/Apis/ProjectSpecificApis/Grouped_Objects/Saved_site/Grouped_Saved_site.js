const parameters = require('./CRUD_parameters');
        global.GroupedCrudsSaved_site_object = {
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
                          preProcessFunction: [],
                          query: {
                          queryNature: { Add: "INSERT", Update: "UPDATE", View: "SELECT", Delete: "DELETE", List: "SELECT" },
                            queryPayload: {
                              Add: async(req, decryptedPayload) => { return "INSERT INTO saved_site (react_content, rating_id, owner_id , created_by, updated_by) VALUES ({{savedSite_reactContent}}, {{savedSite_ratingId}}, {{savedSite_ownerId}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE saved_site SET react_content = {{savedSite_reactContent}}, rating_id = {{savedSite_ratingId}}, owner_id = {{savedSite_ownerId}} WHERE site_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, site_id as savedSite_id,site_id as id, saved_site.react_content as savedSite_reactContent, saved_site.rating_id as savedSite_ratingId, saved_site.owner_id as savedSite_ownerId  FROM saved_site WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            saved_site.site_id as savedSite_id,
                        undefined.undefined as id,
                       saved_site.site_id as  savedSite_siteId,

                          saved_site.site_id as undefined_siteId,
                          
                       
                         
                          null saved_site.react_content as savedSite_reactContent, saved_site.rating_id as savedSite_ratingId, saved_site.owner_id as savedSite_ownerId, 
                        undefined FROM saved_site  WHERE (saved_site.site_id = {{id}}  AND  saved_site.status != 'inactive')
                          
                          
                          ` },
                                        
                                  Delete: async(req, decryptedPayload) => { return "UPDATE saved_site SET status = 'inactive' WHERE site_id = {{id}}"}    

                            },
                            database: "mainDb",
                          },
                          utilityFunctions: {
                            callbackFunction: null,
                            payloadFunction: [],
                            crudFunction: "crudApiGenerator",
                          },
                          postProcessFunction: null
                        },
                        requestMetaData: {
                          requestMethod: { Add: "POST", View: "GET", Update: "PUT", Delete: "DELETE", List: "GET" },
                          permission: null,
                          providedPermissions: false,
                          pagination: { pageSize: 10 },
                        },
                      },
                      response: {
                        successMessage: "saved_site Grouped CRUD Hit successfully!",
                        errorMessage: "Failed to retrieve task_history.",
                      },
                    }
                    
                  ],
                },
              },
            ],
          },
        };
        module.exports = {GroupedCrudsSaved_site_object}