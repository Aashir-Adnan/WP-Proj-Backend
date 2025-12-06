/* CRUD Objects for table: saved_site */
      
      const parameters = require('./CRUD_parameters');
      global.CrudSaved_site_object = {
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
                            Add: async(req, decryptedPayload) => { return "INSERT INTO saved_site (react_content, rating_id, owner_id, created_by, updated_by) VALUES ({{savedSite_reactContent}}, {{savedSite_ratingId}}, {{savedSite_ownerId}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                            Update: async(req, decryptedPayload) => { return "UPDATE saved_site SET react_content = {{savedSite_reactContent}}, rating_id = {{savedSite_ratingId}}, owner_id = {{savedSite_ownerId}} WHERE site_id = {{id}}"},
                            List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, saved_site.site_id as savedSite_id, saved_site.site_id as id, saved_site.site_id as savedSite_siteId,saved_site.react_content as savedSite_reactContent,saved_site.rating_id as savedSite_ratingId,saved_site.owner_id as savedSite_ownerId FROM saved_site  Where saved_site.status != 'inactive' "},
                            View: async(req, decryptedPayload) => { return "SELECT saved_site.site_id as savedSite_id, saved_site.site_id as id, saved_site.site_id as savedSite_siteId,saved_site.react_content as savedSite_reactContent,saved_site.rating_id as savedSite_ratingId,saved_site.owner_id as savedSite_ownerId FROM saved_site  WHERE site_id = {{id}} OR site_id IS NULL"},
                            Delete: async(req, decryptedPayload) => { return"UPDATE saved_site SET status = 'inactive' WHERE site_id = {{id}}"},           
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
                        permission: { Add: "add_saved_site", View: "view_saved_site", Update: "update_saved_site", Delete: "delete_saved_site", List: "list_saved_site" },
                        providedPermissions: false,
                        pagination: { pageSize: 10 },
                      },
                    },
                    response: {
                      successMessage: "Saved_site CRUD Hit successfully!",
                      errorMessage: "Failed to retrieve Saved_site.",
                    },
                  },
                ],
              },
            },
          ],
        },
      };
      module.exports = {CrudSaved_site_object}