/* CRUD Objects for table: ratings */
      
      const parameters = require('./CRUD_parameters');
      global.CrudRatings_object = {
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
                            Add: async(req, decryptedPayload) => { return "INSERT INTO ratings (star_count, total_ratings, created_by, updated_by) VALUES ({{ratings_starCount}}, {{ratings_totalRatings}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                            Update: async(req, decryptedPayload) => { return "UPDATE ratings SET star_count = {{ratings_starCount}}, total_ratings = {{ratings_totalRatings}} WHERE rating_id = {{id}}"},
                            List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, ratings.rating_id as ratings_id, ratings.rating_id as id, ratings.rating_id as ratings_ratingId,ratings.star_count as ratings_starCount,ratings.total_ratings as ratings_totalRatings FROM ratings  Where ratings.status != 'inactive' "},
                            View: async(req, decryptedPayload) => { return "SELECT ratings.rating_id as ratings_id, ratings.rating_id as id, ratings.rating_id as ratings_ratingId,ratings.star_count as ratings_starCount,ratings.total_ratings as ratings_totalRatings FROM ratings  WHERE rating_id = {{id}} OR rating_id IS NULL"},
                            Delete: async(req, decryptedPayload) => { return"UPDATE ratings SET status = 'inactive' WHERE rating_id = {{id}}"},           
                            database: "mainDb"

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
                        permission: { Add: "add_ratings", View: "view_ratings", Update: "update_ratings", Delete: "delete_ratings", List: "list_ratings" },
                        providedPermissions: false,
                        pagination: { pageSize: 10 },
                      },
                    },
                    response: {
                      successMessage: "Ratings CRUD Hit successfully!",
                      errorMessage: "Failed to retrieve Ratings.",
                    },
                  },
                ],
              },
            },
          ],
        },
      };
      module.exports = {CrudRatings_object}