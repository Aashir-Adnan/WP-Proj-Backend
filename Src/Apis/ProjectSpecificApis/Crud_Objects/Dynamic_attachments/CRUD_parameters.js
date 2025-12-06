const parameters = {
              "steps": [
                  {
                  "title": "Dynamic Attachments Crud",
                  "parameters": {
                      "fields": [
                      {
                          "name": "dynamic_attachments",
                          "type": "section",
                          "title": "Dynamic Attachments CRUD",
                          "hideInCreateForm": false,
                          "visible": false, 
                          "required": false,
                          "disabled": false,
                          "validations": "",
                          "dependancyCheck": false,
                          "isPrefilled": false,
                          "source": "req.body",
                          "title": "Dynamic_attachments",
                          "childFields": [
                                {
                                  "name": "dynamicAttachments_id",
                                  "label": "id",
                                  "title": "",
                                  "type": "textField",
                                  "required": false,
                                  "hideInCreateForm": true,
                                  "visible": true,
                                  "disabled": false,
                                  "dependancyCheck": false,
                                  "isPrefilled": false,
                                  "source": "req.query",
                                  "min": "",
                                  "max": "",
                                  "selectServer": false,
                                  "dynamicKey": "dynamicAttachments_id"
                                },
                               {
                                  "name": "actionPerformerURDD",
                                  "label": "actionPerformerURDD",
                                  "title": "",
                                  "type": "textField",
                                  "required": false,
                                  "hideInCreateForm": false,
                                  "visible": true,
                                  "disabled": false,
                                  "dependancyCheck": false,
                                  "isPrefilled": false,
                                  "source": "req.body",
                                  "min": "",
                                  "max": "",
                                  "selectServer": false,
                                  "dynamicKey": "actionPerformerURDD",
                                  "alias" : "actionPerformerURDD",
                                },
                              
                                  {
                                  "name": "table_name",
                                  "label": "Table Name",
                                  "title": "",
                                  "type": "textField",
                                  "required": false,
                                  "hideInCreateForm": false,
                                  "visible": true,
                                  "disabled": false,
                                  "dependancyCheck": false,
                                  "isPrefilled": false,
                                  "source": "req.body",
                                  "min": "",
                                  "max": "",
                                  "selectServer": false,
                                  "dynamicKey": "dynamicAttachments_tableName",
                                  "alias" : "dynamic_attachments.table_name",
                                  },
                                  {
                                  "name": "primary_key",
                                  "label": "Primary Key",
                                  "title": "",
                                  "type": "textField",
                                  "required": false,
                                  "hideInCreateForm": false,
                                  "visible": true,
                                  "disabled": false,
                                  "dependancyCheck": false,
                                  "isPrefilled": false,
                                  "source": "req.body",
                                  "min": "",
                                  "max": "",
                                  "selectServer": false,
                                  "dynamicKey": "dynamicAttachments_primaryKey",
                                  "alias" : "dynamic_attachments.primary_key",
                                  },
                                  {
                                  "name": "attachment_id",
                                  "label": "Attachment Id",
                                  "title": "",
                                  "type": "textField",
                                  "required": false,
                                  "hideInCreateForm": false,
                                  "visible": true,
                                  "disabled": false,
                                  "dependancyCheck": false,
                                  "isPrefilled": false,
                                  "source": "req.body",
                                  "min": "",
                                  "max": "",
                                  "selectServer": false,
                                  "dynamicKey": "dynamicAttachments_attachmentId",
                                  "alias" : "dynamic_attachments.attachment_id",
                                  },
                                  
                          ]
                      }
                      ]
                  },
                  "buttons": [
                      {
                      "type": "submit",
                      "label": "Submit"
                      }
                  ]
                  }
              ],
              "colMapper": "{ 'dynamic_attachments_dynamicAttachmentId' : 'dynamic_attachment_id',  'dynamic_attachments_tableName' : 'table_name',  'dynamic_attachments_primaryKey' : 'primary_key',  'dynamic_attachments_attachmentId' : 'attachment_id',  'dynamic_attachments_status' : 'status',  'dynamic_attachments_createdBy' : 'created_by',  'dynamic_attachments_updatedBy' : 'updated_by',  'dynamic_attachments_createdAt' : 'created_at',  'dynamic_attachments_updatedAt' : 'updated_at'}"
              };
              module.exports = parameters;