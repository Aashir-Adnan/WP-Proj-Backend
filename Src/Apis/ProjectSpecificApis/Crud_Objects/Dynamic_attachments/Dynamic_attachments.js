/* CRUD Objects for table: dynamic_attachments */
      
      const parameters = require('./CRUD_parameters');
      global.CrudDynamic_attachments_object = {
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
                            Add: async(req, decryptedPayload) => { return "INSERT INTO dynamic_attachments (table_name, primary_key, attachment_id, created_by, updated_by) VALUES ({{dynamicAttachments_tableName}}, {{dynamicAttachments_primaryKey}}, {{dynamicAttachments_attachmentId}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                            Update: async(req, decryptedPayload) => { return "UPDATE dynamic_attachments SET table_name = {{dynamicAttachments_tableName}}, primary_key = {{dynamicAttachments_primaryKey}}, attachment_id = {{dynamicAttachments_attachmentId}} WHERE dynamic_attachment_id = {{id}}"},
                            List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, dynamic_attachments.dynamic_attachment_id as dynamicAttachments_id, dynamic_attachments.dynamic_attachment_id as id, dynamic_attachments.dynamic_attachment_id as dynamicAttachments_dynamicAttachmentId,dynamic_attachments.table_name as dynamicAttachments_tableName,dynamic_attachments.primary_key as dynamicAttachments_primaryKey,dynamic_attachments.attachment_id as dynamicAttachments_attachmentId,dynamic_attachments.status as dynamicAttachments_status,dynamic_attachments.created_by as dynamicAttachments_createdBy,dynamic_attachments.updated_by as dynamicAttachments_updatedBy,dynamic_attachments.created_at as dynamicAttachments_createdAt,dynamic_attachments.updated_at as dynamicAttachments_updatedAt, attachments.attachment_name as attachments_attachmentName FROM dynamic_attachments LEFT JOIN attachments ON dynamic_attachments.attachment_id = attachments.attachment_id Where dynamic_attachments.status != 'inactive' "},
                            View: async(req, decryptedPayload) => { return "SELECT dynamic_attachments.dynamic_attachment_id as dynamicAttachments_id, dynamic_attachments.dynamic_attachment_id as id, dynamic_attachments.dynamic_attachment_id as dynamicAttachments_dynamicAttachmentId,dynamic_attachments.table_name as dynamicAttachments_tableName,dynamic_attachments.primary_key as dynamicAttachments_primaryKey,dynamic_attachments.attachment_id as dynamicAttachments_attachmentId,dynamic_attachments.status as dynamicAttachments_status,dynamic_attachments.created_by as dynamicAttachments_createdBy,dynamic_attachments.updated_by as dynamicAttachments_updatedBy,dynamic_attachments.created_at as dynamicAttachments_createdAt,dynamic_attachments.updated_at as dynamicAttachments_updatedAt, attachments.attachment_name as attachments_attachmentName FROM dynamic_attachments LEFT JOIN attachments ON dynamic_attachments.attachment_id = attachments.attachment_id WHERE dynamic_attachment_id = {{id}} OR dynamic_attachment_id IS NULL"},
                            Delete: async(req, decryptedPayload) => { return"UPDATE dynamic_attachments SET status = 'inactive' WHERE dynamic_attachment_id = {{id}}"},           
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
                        permission: { Add: "add_dynamic_attachments", View: "view_dynamic_attachments", Update: "update_dynamic_attachments", Delete: "delete_dynamic_attachments", List: "list_dynamic_attachments" },
                        providedPermissions: false,
                        pagination: { pageSize: 10 },
                      },
                    },
                    response: {
                      successMessage: "Dynamic_attachments CRUD Hit successfully!",
                      errorMessage: "Failed to retrieve Dynamic_attachments.",
                    },
                  },
                ],
              },
            },
          ],
        },
      };
      module.exports = {CrudDynamic_attachments_object}