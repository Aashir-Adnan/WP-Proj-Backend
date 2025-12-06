const parameters = require('./CRUD_parameters');
        global.GroupedCrudsRatings_object = {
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
                              Add: async(req, decryptedPayload) => { return "INSERT INTO ratings (star_count, total_ratings , created_by, updated_by) VALUES ({{ratings_starCount}}, {{ratings_totalRatings}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE ratings SET star_count = {{ratings_starCount}}, total_ratings = {{ratings_totalRatings}} WHERE rating_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, rating_id as ratings_id,rating_id as id, ratings.star_count as ratings_starCount, ratings.total_ratings as ratings_totalRatings  FROM ratings WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            ratings.rating_id as ratings_id,
                        undefined.undefined as id,
                       ratings.rating_id as  ratings_ratingId,

                          ratings.rating_id as undefined_ratingId,
                          
                       
                         
                          null ratings.star_count as ratings_starCount, ratings.total_ratings as ratings_totalRatings, 
                        undefined FROM ratings  WHERE (ratings.rating_id = {{id}}  AND  ratings.status != 'inactive')
                          
                          
                          ` },
                                        
                                  Delete: async(req, decryptedPayload) => { return "UPDATE ratings SET status = 'inactive' WHERE rating_id = {{id}}"}    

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
                        successMessage: "ratings Grouped CRUD Hit successfully!",
                        errorMessage: "Failed to retrieve task_history.",
                      },
                    }
                    
                  ],
                },
              },
            ],
          },
        };
        module.exports = {GroupedCrudsRatings_object}