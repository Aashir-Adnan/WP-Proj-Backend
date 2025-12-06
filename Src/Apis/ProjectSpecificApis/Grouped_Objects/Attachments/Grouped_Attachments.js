const parameters = require('./CRUD_parameters');
        global.GroupedCrudsAttachments_object = {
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
                              Add: async(req, decryptedPayload) => { return "INSERT INTO attachments (attachment_name, attachment_type, attachment_size, attachment_link , created_by, updated_by) VALUES ({{attachments_attachmentName}}, {{attachments_attachmentType}}, {{attachments_attachmentSize}}, {{attachments_attachmentLink}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE attachments SET attachment_name = {{attachments_attachmentName}}, attachment_type = {{attachments_attachmentType}}, attachment_size = {{attachments_attachmentSize}}, attachment_link = {{attachments_attachmentLink}}, created_by = {{attachments_createdBy}}, updated_by = {{attachments_updatedBy}} WHERE attachment_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, attachment_id as attachments_id,attachment_id as id, attachments.attachment_name as attachments_attachmentName, attachments.attachment_type as attachments_attachmentType, attachments.attachment_size as attachments_attachmentSize, attachments.attachment_link as attachments_attachmentLink  FROM attachments WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            attachments.attachment_id as attachments_id, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_id, dynamic_attachments.dynamic_attachment_id as dynamicAttachments_id, users.user_id as users_id, roles_designations_department.role_designation_department_id as rolesDesignationsDepartment_id, designations.designation_id as designations_id, roles.role_id as roles_id, departments.department_id as departments_id,
                        user_roles_designations_department.user_role_designation_department_id as id,
                       attachments.attachment_id as  attachments_attachmentId, user_roles_designations_department.user_role_designation_department_id as  userRolesDesignationsDepartment_userRoleDesignationDepartmentId, dynamic_attachments.dynamic_attachment_id as  dynamicAttachments_dynamicAttachmentId, users.first_name as  userRolesDesignationsDepartment_usersName, roles_designations_department.role_designation_department_id as  rolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_name as  userRolesDesignationsDepartment_designationsName, roles.role_name as  userRolesDesignationsDepartment_rolesName, departments.department_name as  userRolesDesignationsDepartment_departmentsName,

                          attachments.attachment_id as userRolesDesignationsDepartment_attachmentId, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_userRoleDesignationDepartmentId, dynamic_attachments.dynamic_attachment_id as userRolesDesignationsDepartment_dynamicAttachmentId, users.user_id as userRolesDesignationsDepartment_userId, roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_id as userRolesDesignationsDepartment_designationId, roles.role_id as userRolesDesignationsDepartment_roleId, departments.department_id as userRolesDesignationsDepartment_departmentId,
                          
                       
                         
                          CONCAT_WS(' ', LEFT(designations.designation_name, 10), LEFT(roles.role_name, 10), LEFT(departments.department_name, 10)) AS  userRolesDesignationsDepartment_rolesDesignationsDepartmentName, attachments.attachment_name as attachments_attachmentName, attachments.attachment_type as attachments_attachmentType, attachments.attachment_size as attachments_attachmentSize, attachments.attachment_link as attachments_attachmentLink, 
                        user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate FROM attachments LEFT JOIN user_roles_designations_department ON user_roles_designations_department.user_role_designation_department_id = attachments.created_by AND user_roles_designations_department.status !='inactive' LEFT JOIN dynamic_attachments ON dynamic_attachments.attachment_id = attachments.attachment_id AND dynamic_attachments.status !='inactive' LEFT JOIN users ON (users.image_attachment_id = attachments.attachment_id OR users.user_id = user_roles_designations_department.user_id) LEFT JOIN roles_designations_department ON roles_designations_department.role_designation_department_id = user_roles_designations_department.role_designation_department_id AND roles_designations_department.status !='inactive' LEFT JOIN designations ON designations.designation_id = roles_designations_department.designation_id AND designations.status !='inactive' LEFT JOIN roles ON roles.role_id = roles_designations_department.role_id AND roles.status !='inactive' LEFT JOIN departments ON departments.department_id = roles_designations_department.department_id AND departments.status !='inactive' WHERE (attachments.attachment_id = {{id}}  AND  attachments.status != 'inactive')
                          
                          
                          ` },
                                        
                                  Delete: async(req, decryptedPayload) => { return "UPDATE attachments SET status = 'inactive' WHERE attachment_id = {{id}}"}    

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
                        successMessage: "attachments Grouped CRUD Hit successfully!",
                        errorMessage: "Failed to retrieve task_history.",
                      },
                    }
                    ,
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
                              Add: async(req, decryptedPayload) => { return "INSERT INTO user_roles_designations_department (role_designation_department_id, user_id, start_date, end_date , created_by, updated_by) VALUES ({{userRolesDesignationsDepartment_roleDesignationDepartmentId}}, {{userRolesDesignationsDepartment_userId}}, {{userRolesDesignationsDepartment_startDate}}, {{userRolesDesignationsDepartment_endDate}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE user_roles_designations_department SET role_designation_department_id = {{userRolesDesignationsDepartment_roleDesignationDepartmentId}}, user_id = {{userRolesDesignationsDepartment_userId}}, start_date = {{userRolesDesignationsDepartment_startDate}}, end_date = {{userRolesDesignationsDepartment_endDate}}, created_by = {{userRolesDesignationsDepartment_createdBy}}, updated_by = {{userRolesDesignationsDepartment_updatedBy}} WHERE user_role_designation_department_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, user_role_designation_department_id as userRolesDesignationsDepartment_id,user_role_designation_department_id as id, user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate  FROM user_roles_designations_department WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            attachments.attachment_id as attachments_id, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_id, dynamic_attachments.dynamic_attachment_id as dynamicAttachments_id, users.user_id as users_id, roles_designations_department.role_designation_department_id as rolesDesignationsDepartment_id, designations.designation_id as designations_id, roles.role_id as roles_id, departments.department_id as departments_id,
                        user_roles_designations_department.user_role_designation_department_id as id,
                       attachments.attachment_id as  attachments_attachmentId, user_roles_designations_department.user_role_designation_department_id as  userRolesDesignationsDepartment_userRoleDesignationDepartmentId, dynamic_attachments.dynamic_attachment_id as  dynamicAttachments_dynamicAttachmentId, users.first_name as  userRolesDesignationsDepartment_usersName, roles_designations_department.role_designation_department_id as  rolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_name as  userRolesDesignationsDepartment_designationsName, roles.role_name as  userRolesDesignationsDepartment_rolesName, departments.department_name as  userRolesDesignationsDepartment_departmentsName,

                          attachments.attachment_id as userRolesDesignationsDepartment_attachmentId, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_userRoleDesignationDepartmentId, dynamic_attachments.dynamic_attachment_id as userRolesDesignationsDepartment_dynamicAttachmentId, users.user_id as userRolesDesignationsDepartment_userId, roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_id as userRolesDesignationsDepartment_designationId, roles.role_id as userRolesDesignationsDepartment_roleId, departments.department_id as userRolesDesignationsDepartment_departmentId,
                          
                       
                         
                          CONCAT_WS(' ', LEFT(designations.designation_name, 10), LEFT(roles.role_name, 10), LEFT(departments.department_name, 10)) AS  userRolesDesignationsDepartment_rolesDesignationsDepartmentName, user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate, 
                        user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate FROM attachments LEFT JOIN user_roles_designations_department ON user_roles_designations_department.user_role_designation_department_id = attachments.created_by AND user_roles_designations_department.status !='inactive' LEFT JOIN dynamic_attachments ON dynamic_attachments.attachment_id = attachments.attachment_id AND dynamic_attachments.status !='inactive' LEFT JOIN users ON (users.image_attachment_id = attachments.attachment_id OR users.user_id = user_roles_designations_department.user_id) LEFT JOIN roles_designations_department ON roles_designations_department.role_designation_department_id = user_roles_designations_department.role_designation_department_id AND roles_designations_department.status !='inactive' LEFT JOIN designations ON designations.designation_id = roles_designations_department.designation_id AND designations.status !='inactive' LEFT JOIN roles ON roles.role_id = roles_designations_department.role_id AND roles.status !='inactive' LEFT JOIN departments ON departments.department_id = roles_designations_department.department_id AND departments.status !='inactive' WHERE (user_roles_designations_department.user_role_designation_department_id = {{id}}  AND  user_roles_designations_department.status != 'inactive')
                          
                          
                          ` },
                                        
                                  Delete: async(req, decryptedPayload) => { return "UPDATE user_roles_designations_department SET status = 'inactive' WHERE user_role_designation_department_id = {{id}}"}    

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
                        successMessage: "user_roles_designations_department Grouped CRUD Hit successfully!",
                        errorMessage: "Failed to retrieve task_history.",
                      },
                    }
                    ,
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
                              Add: async(req, decryptedPayload) => { return "INSERT INTO dynamic_attachments (table_name, primary_key, attachment_id , created_by, updated_by) VALUES ({{dynamicAttachments_tableName}}, {{dynamicAttachments_primaryKey}}, {{dynamicAttachments_attachmentId}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE dynamic_attachments SET table_name = {{dynamicAttachments_tableName}}, primary_key = {{dynamicAttachments_primaryKey}}, attachment_id = {{dynamicAttachments_attachmentId}}, created_by = {{dynamicAttachments_createdBy}}, updated_by = {{dynamicAttachments_updatedBy}} WHERE dynamic_attachment_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, dynamic_attachment_id as dynamicAttachments_id,dynamic_attachment_id as id, dynamic_attachments.table_name as dynamicAttachments_tableName, dynamic_attachments.primary_key as dynamicAttachments_primaryKey, dynamic_attachments.attachment_id as dynamicAttachments_attachmentId  FROM dynamic_attachments WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            attachments.attachment_id as attachments_id, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_id, dynamic_attachments.dynamic_attachment_id as dynamicAttachments_id, users.user_id as users_id, roles_designations_department.role_designation_department_id as rolesDesignationsDepartment_id, designations.designation_id as designations_id, roles.role_id as roles_id, departments.department_id as departments_id,
                        user_roles_designations_department.user_role_designation_department_id as id,
                       attachments.attachment_id as  attachments_attachmentId, user_roles_designations_department.user_role_designation_department_id as  userRolesDesignationsDepartment_userRoleDesignationDepartmentId, dynamic_attachments.dynamic_attachment_id as  dynamicAttachments_dynamicAttachmentId, users.first_name as  userRolesDesignationsDepartment_usersName, roles_designations_department.role_designation_department_id as  rolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_name as  userRolesDesignationsDepartment_designationsName, roles.role_name as  userRolesDesignationsDepartment_rolesName, departments.department_name as  userRolesDesignationsDepartment_departmentsName,

                          attachments.attachment_id as userRolesDesignationsDepartment_attachmentId, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_userRoleDesignationDepartmentId, dynamic_attachments.dynamic_attachment_id as userRolesDesignationsDepartment_dynamicAttachmentId, users.user_id as userRolesDesignationsDepartment_userId, roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_id as userRolesDesignationsDepartment_designationId, roles.role_id as userRolesDesignationsDepartment_roleId, departments.department_id as userRolesDesignationsDepartment_departmentId,
                          
                       
                         
                          CONCAT_WS(' ', LEFT(designations.designation_name, 10), LEFT(roles.role_name, 10), LEFT(departments.department_name, 10)) AS  userRolesDesignationsDepartment_rolesDesignationsDepartmentName, dynamic_attachments.table_name as dynamicAttachments_tableName, dynamic_attachments.primary_key as dynamicAttachments_primaryKey, dynamic_attachments.attachment_id as dynamicAttachments_attachmentId, 
                        user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate FROM attachments LEFT JOIN user_roles_designations_department ON user_roles_designations_department.user_role_designation_department_id = attachments.created_by AND user_roles_designations_department.status !='inactive' LEFT JOIN dynamic_attachments ON dynamic_attachments.attachment_id = attachments.attachment_id AND dynamic_attachments.status !='inactive' LEFT JOIN users ON (users.image_attachment_id = attachments.attachment_id OR users.user_id = user_roles_designations_department.user_id) LEFT JOIN roles_designations_department ON roles_designations_department.role_designation_department_id = user_roles_designations_department.role_designation_department_id AND roles_designations_department.status !='inactive' LEFT JOIN designations ON designations.designation_id = roles_designations_department.designation_id AND designations.status !='inactive' LEFT JOIN roles ON roles.role_id = roles_designations_department.role_id AND roles.status !='inactive' LEFT JOIN departments ON departments.department_id = roles_designations_department.department_id AND departments.status !='inactive' WHERE (dynamic_attachments.dynamic_attachment_id = {{id}}  AND  dynamic_attachments.status != 'inactive')
                          
                          
                          ` },
                                        
                                  Delete: async(req, decryptedPayload) => { return "UPDATE dynamic_attachments SET status = 'inactive' WHERE dynamic_attachment_id = {{id}}"}    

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
                        successMessage: "dynamic_attachments Grouped CRUD Hit successfully!",
                        errorMessage: "Failed to retrieve task_history.",
                      },
                    }
                    ,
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
                              Add: async(req, decryptedPayload) => { return "INSERT INTO users (first_name, last_name, email, signIn_flag, phone_no, cnic, gender, father_name, image_attachment_id, address, date_of_birth, blood_group, translation_code_id, parent_id, religion , created_by, updated_by) VALUES ({{users_firstName}}, {{users_lastName}}, {{users_email}}, {{users_signInFlag}}, {{users_phoneNo}}, {{users_cnic}}, {{users_gender}}, {{users_fatherName}}, {{users_imageAttachmentId}}, {{users_address}}, {{users_dateOfBirth}}, {{users_bloodGroup}}, {{users_translationCodeId}}, {{users_parentId}}, {{users_religion}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE users SET first_name = {{users_firstName}}, last_name = {{users_lastName}}, email = {{users_email}}, signIn_flag = {{users_signInFlag}}, phone_no = {{users_phoneNo}}, cnic = {{users_cnic}}, gender = {{users_gender}}, father_name = {{users_fatherName}}, image_attachment_id = {{users_imageAttachmentId}}, address = {{users_address}}, date_of_birth = {{users_dateOfBirth}}, blood_group = {{users_bloodGroup}}, translation_code_id = {{users_translationCodeId}}, parent_id = {{users_parentId}}, religion = {{users_religion}}, created_by = {{users_createdBy}}, updated_by = {{users_updatedBy}} WHERE user_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, user_id as users_id,user_id as id, users.first_name as users_firstName, users.last_name as users_lastName, users.email as users_email, users.signIn_flag as users_signInFlag, users.phone_no as users_phoneNo, users.cnic as users_cnic, users.gender as users_gender, users.father_name as users_fatherName, users.image_attachment_id as users_imageAttachmentId, users.address as users_address, users.date_of_birth as users_dateOfBirth, users.blood_group as users_bloodGroup, users.translation_code_id as users_translationCodeId, users.parent_id as users_parentId, users.religion as users_religion  FROM users WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            attachments.attachment_id as attachments_id, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_id, dynamic_attachments.dynamic_attachment_id as dynamicAttachments_id, users.user_id as users_id, roles_designations_department.role_designation_department_id as rolesDesignationsDepartment_id, designations.designation_id as designations_id, roles.role_id as roles_id, departments.department_id as departments_id,
                        user_roles_designations_department.user_role_designation_department_id as id,
                       attachments.attachment_id as  attachments_attachmentId, user_roles_designations_department.user_role_designation_department_id as  userRolesDesignationsDepartment_userRoleDesignationDepartmentId, dynamic_attachments.dynamic_attachment_id as  dynamicAttachments_dynamicAttachmentId, users.first_name as  userRolesDesignationsDepartment_usersName, roles_designations_department.role_designation_department_id as  rolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_name as  userRolesDesignationsDepartment_designationsName, roles.role_name as  userRolesDesignationsDepartment_rolesName, departments.department_name as  userRolesDesignationsDepartment_departmentsName,

                          attachments.attachment_id as userRolesDesignationsDepartment_attachmentId, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_userRoleDesignationDepartmentId, dynamic_attachments.dynamic_attachment_id as userRolesDesignationsDepartment_dynamicAttachmentId, users.user_id as userRolesDesignationsDepartment_userId, roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_id as userRolesDesignationsDepartment_designationId, roles.role_id as userRolesDesignationsDepartment_roleId, departments.department_id as userRolesDesignationsDepartment_departmentId,
                          
                       
                         
                          CONCAT_WS(' ', LEFT(designations.designation_name, 10), LEFT(roles.role_name, 10), LEFT(departments.department_name, 10)) AS  userRolesDesignationsDepartment_rolesDesignationsDepartmentName, users.first_name as users_firstName, users.last_name as users_lastName, users.email as users_email, users.signIn_flag as users_signInFlag, users.phone_no as users_phoneNo, users.cnic as users_cnic, users.gender as users_gender, users.father_name as users_fatherName, users.image_attachment_id as users_imageAttachmentId, users.address as users_address, users.date_of_birth as users_dateOfBirth, users.blood_group as users_bloodGroup, users.translation_code_id as users_translationCodeId, users.parent_id as users_parentId, users.religion as users_religion, 
                        user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate FROM attachments LEFT JOIN user_roles_designations_department ON user_roles_designations_department.user_role_designation_department_id = attachments.created_by AND user_roles_designations_department.status !='inactive' LEFT JOIN dynamic_attachments ON dynamic_attachments.attachment_id = attachments.attachment_id AND dynamic_attachments.status !='inactive' LEFT JOIN users ON (users.image_attachment_id = attachments.attachment_id OR users.user_id = user_roles_designations_department.user_id) LEFT JOIN roles_designations_department ON roles_designations_department.role_designation_department_id = user_roles_designations_department.role_designation_department_id AND roles_designations_department.status !='inactive' LEFT JOIN designations ON designations.designation_id = roles_designations_department.designation_id AND designations.status !='inactive' LEFT JOIN roles ON roles.role_id = roles_designations_department.role_id AND roles.status !='inactive' LEFT JOIN departments ON departments.department_id = roles_designations_department.department_id AND departments.status !='inactive' WHERE (users.user_id = {{id}}  AND  users.status != 'inactive')
                          
                          
                          ` },
                                        
                                  Delete: async(req, decryptedPayload) => { return "UPDATE users SET status = 'inactive' WHERE user_id = {{id}}"}    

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
                        successMessage: "users Grouped CRUD Hit successfully!",
                        errorMessage: "Failed to retrieve task_history.",
                      },
                    }
                    
                  ],
                },
              },
            ],
          },
        };
        module.exports = {GroupedCrudsAttachments_object}