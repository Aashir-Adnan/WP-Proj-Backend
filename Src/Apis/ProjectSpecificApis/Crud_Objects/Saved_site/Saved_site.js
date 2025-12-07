/* CRUD Objects for table: saved_site */

async function parametrizedEntry(req, decryptedPayload) {
  try {
    if (req.method === "GET") return;
    else if (req.method === "POST") {
      const response = await executeQuery(
        `
      INSERT INTO saved_site (react_content, page_name, owner_id, cumulative_rating, rating_count, attachment_id) VALUES (?, '${decryptedPayload.savedSite_title}', ${decryptedPayload.savedSite_ownerId}, ${decryptedPayload.savedSite_cumulativeRating}, ${decryptedPayload.savedSite_ratingCount}, ${decryptedPayload.savedSite_attachmentId})
    `,
        [decryptedPayload.savedSite_reactContent]
      )
      console.log("Parametrized Entry Executed", response);
      return { message: "Site Saved Successfully" };
    }
    else {
      const response = await executeQuery(
        `
          UPDATE saved_site SET cumulative_rating = ${decryptedPayload.savedSite_cumulativeRating}, rating_count = ${decryptedPayload.savedSite_ratingCount} WHERE site_id = ${decryptedPayload.id}
        `,
        [decryptedPayload.savedSite_reactContent]
      )
      console.log("Parametrized Entry Executed", response);
      return { message: "Site Saved Successfully" };
    }

  }
  catch (err) {
    return { message: "You Have Already Saved this Site" };
  }
}
const { executeQuery } = require('../../../../../Services/Integrations/Database/queryExecution');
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
                        encryption: false,
                        // encryption: {
                        //   platformEncryption: true,
                        //   accessToken: true
                        // },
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
                  preProcessFunction: [parametrizedEntry],
                  query: {
                    queryNature: { Add: "INSERT", Update: "UPDATE", View: "SELECT", Delete: "DELETE", List: "SELECT" },
                    queryPayload: {
                      Add: null,
                      Update: null,
                      List: async (req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, saved_site.site_id as savedSite_id, saved_site.site_id as id, saved_site.site_id as savedSite_siteId,saved_site.react_content as savedSite_reactContent,saved_site.cumulative_rating as savedSite_cumulativeRating, saved_site.rating_count as savedSite_ratingCount,saved_site.owner_id as savedSite_ownerId, saved_site.page_name as savedSite_pageName, users.username as users_username, saved_site.attachment_id as savedSite_attachmentId FROM saved_site JOIN users ON saved_site.owner_id = users.user_id " },
                      View: async (req, decryptedPayload) => { return "SELECT saved_site.site_id as savedSite_id, saved_site.site_id as id, saved_site.site_id as savedSite_siteId,saved_site.react_content as savedSite_reactContent,saved_site.cumulative_rating as savedSite_cumulativeRating, saved_site.rating_count as savedSite_ratingCount,saved_site.owner_id as savedSite_ownerId, saved_site.page_name as savedSite_pageName FROM saved_site WHERE owner_id = {{id}}" },
                      Delete: async (req, decryptedPayload) => { return "UPDATE saved_site SET status = 'inactive' WHERE site_id = {{id}}" },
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
                  permission: null,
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
module.exports = { CrudSaved_site_object }