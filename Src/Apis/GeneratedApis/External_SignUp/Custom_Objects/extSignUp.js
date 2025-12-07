const { signUpVerif } = require("../../../../HelperFunctions/PreProcessingFunctions/signUpVerif")

async function cleanIdReturn(req, decryptedPayload) {
  return { userId: decryptedPayload["queryResolverOutput"] }
}
global.ExtSignUp_object = {
  "versions": {
    "versionData": [{
      "*": {
        "steps": [
          {
            "config": {
              "features": {
                "multistep": true,
                "parameters": true,
                "pagination": false,
              },
              "communication": {
                "encryption": false
              },
              "verification": {
                "otp": false,
                "accessToken": false
              }
            },
            "data": {
              "parameters": {
                "fields":
                  [
                  ]
              },
              "apiInfo":
              {
                "preProcessFunction": [signUpVerif],
                "query": {
                  "queryNature": "",
                  "queryPayload": async (req, decryptedPayload) => {
                    const signUpPayload = decryptedPayload["signUpVerif"];
                    return `
                        INSERT INTO users (username, first_name, email, signIn_Flag) VALUES ('${signUpPayload.name}', '${signUpPayload.name}', '${signUpPayload.email}', '${signUpPayload.source}')
                        ON DUPLICATE KEY UPDATE user_id = LAST_INSERT_ID(user_id);
                    `
                  },
                  "database": "ubs_db"
                },
                postProcessFunction: null,
              }
              ,
              "requestMetaData": {
                "requestMethod": "POST",
                "permission": null,
                "pagination": {
                  "pageSize": 10
                }
              }
            },
            "response": {
              "successMessage": "Configuration generated successfully!",
              "errorMessage": "There was an error generating the configuration."
            }
          }
        ]
      },
    }]
  }
}
module.exports = { ExtSignUp_object }