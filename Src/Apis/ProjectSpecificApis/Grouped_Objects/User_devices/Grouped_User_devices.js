const parameters = require('./CRUD_parameters');
        global.GroupedCrudsUser_devices_object = {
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
                              Add: async(req, decryptedPayload) => { return "INSERT INTO user_devices (user_id, device_token, device_name, platform_version_id, os_version , created_by, updated_by) VALUES ({{userDevices_userId}}, {{userDevices_deviceToken}}, {{userDevices_deviceName}}, {{userDevices_platformVersionId}}, {{userDevices_osVersion}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE user_devices SET user_id = {{userDevices_userId}}, device_token = {{userDevices_deviceToken}}, device_name = {{userDevices_deviceName}}, platform_version_id = {{userDevices_platformVersionId}}, os_version = {{userDevices_osVersion}}, created_by = {{userDevices_createdBy}}, updated_by = {{userDevices_updatedBy}} WHERE user_device_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, user_device_id as userDevices_id,user_device_id as id, user_devices.user_id as userDevices_userId, user_devices.device_token as userDevices_deviceToken, user_devices.device_name as userDevices_deviceName, user_devices.platform_version_id as userDevices_platformVersionId, user_devices.os_version as userDevices_osVersion  FROM user_devices WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            user_devices.user_device_id as userDevices_id, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_id, users.user_id as users_id, device_otp.device_otp_id as deviceOtp_id, user_device_notifications.user_device_notification_id as userDeviceNotifications_id, roles_designations_department.role_designation_department_id as rolesDesignationsDepartment_id, designations.designation_id as designations_id, roles.role_id as roles_id, departments.department_id as departments_id, notifications.notification_id as notifications_id,
                        user_roles_designations_department.user_role_designation_department_id as id,
                       user_devices.device_name as  userRolesDesignationsDepartment_userDevicesName, user_roles_designations_department.user_role_designation_department_id as  userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.first_name as  userRolesDesignationsDepartment_usersName, device_otp.device_otp_id as  deviceOtp_deviceOtpId, user_device_notifications.user_device_notification_id as  userDeviceNotifications_userDeviceNotificationId, roles_designations_department.role_designation_department_id as  rolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_name as  userRolesDesignationsDepartment_designationsName, roles.role_name as  userRolesDesignationsDepartment_rolesName, departments.department_name as  userRolesDesignationsDepartment_departmentsName, notifications.notification_title as  userRolesDesignationsDepartment_notificationsName,

                          user_devices.user_device_id as userRolesDesignationsDepartment_userDeviceId, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.user_id as userRolesDesignationsDepartment_userId, device_otp.device_otp_id as userRolesDesignationsDepartment_deviceOtpId, user_device_notifications.user_device_notification_id as userRolesDesignationsDepartment_userDeviceNotificationId, roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_id as userRolesDesignationsDepartment_designationId, roles.role_id as userRolesDesignationsDepartment_roleId, departments.department_id as userRolesDesignationsDepartment_departmentId, notifications.notification_id as userRolesDesignationsDepartment_notificationId,
                          
                       
                         
                          CONCAT_WS(' ', LEFT(designations.designation_name, 10), LEFT(roles.role_name, 10), LEFT(departments.department_name, 10)) AS  userRolesDesignationsDepartment_rolesDesignationsDepartmentName, user_devices.user_id as userDevices_userId, user_devices.device_token as userDevices_deviceToken, user_devices.device_name as userDevices_deviceName, user_devices.platform_version_id as userDevices_platformVersionId, user_devices.os_version as userDevices_osVersion, 
                        user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate FROM user_devices LEFT JOIN user_roles_designations_department ON user_roles_designations_department.user_role_designation_department_id = user_devices.created_by AND user_roles_designations_department.status !='inactive' LEFT JOIN users ON (users.user_id = user_devices.user_id OR users.user_id = user_roles_designations_department.user_id) LEFT JOIN device_otp ON device_otp.user_device_id = user_devices.user_device_id AND device_otp.status !='inactive' LEFT JOIN user_device_notifications ON user_device_notifications.user_device_id = user_devices.user_device_id AND user_device_notifications.status !='inactive' LEFT JOIN roles_designations_department ON roles_designations_department.role_designation_department_id = user_roles_designations_department.role_designation_department_id AND roles_designations_department.status !='inactive' LEFT JOIN designations ON designations.designation_id = roles_designations_department.designation_id AND designations.status !='inactive' LEFT JOIN roles ON roles.role_id = roles_designations_department.role_id AND roles.status !='inactive' LEFT JOIN departments ON departments.department_id = roles_designations_department.department_id AND departments.status !='inactive' LEFT JOIN notifications ON (notifications.sent_to_user_role_designation_department_id = user_roles_designations_department.user_role_designation_department_id OR notifications.notification_id = user_device_notifications.notification_id) WHERE (user_devices.user_device_id = {{id}}  AND  user_devices.status != 'inactive')
                          
                          
                          ` },
                                        
                                  Delete: async(req, decryptedPayload) => { return "UPDATE user_devices SET status = 'inactive' WHERE user_device_id = {{id}}"}    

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
                        successMessage: "user_devices Grouped CRUD Hit successfully!",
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
                            user_devices.user_device_id as userDevices_id, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_id, users.user_id as users_id, device_otp.device_otp_id as deviceOtp_id, user_device_notifications.user_device_notification_id as userDeviceNotifications_id, roles_designations_department.role_designation_department_id as rolesDesignationsDepartment_id, designations.designation_id as designations_id, roles.role_id as roles_id, departments.department_id as departments_id, notifications.notification_id as notifications_id,
                        user_roles_designations_department.user_role_designation_department_id as id,
                       user_devices.device_name as  userRolesDesignationsDepartment_userDevicesName, user_roles_designations_department.user_role_designation_department_id as  userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.first_name as  userRolesDesignationsDepartment_usersName, device_otp.device_otp_id as  deviceOtp_deviceOtpId, user_device_notifications.user_device_notification_id as  userDeviceNotifications_userDeviceNotificationId, roles_designations_department.role_designation_department_id as  rolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_name as  userRolesDesignationsDepartment_designationsName, roles.role_name as  userRolesDesignationsDepartment_rolesName, departments.department_name as  userRolesDesignationsDepartment_departmentsName, notifications.notification_title as  userRolesDesignationsDepartment_notificationsName,

                          user_devices.user_device_id as userRolesDesignationsDepartment_userDeviceId, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.user_id as userRolesDesignationsDepartment_userId, device_otp.device_otp_id as userRolesDesignationsDepartment_deviceOtpId, user_device_notifications.user_device_notification_id as userRolesDesignationsDepartment_userDeviceNotificationId, roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_id as userRolesDesignationsDepartment_designationId, roles.role_id as userRolesDesignationsDepartment_roleId, departments.department_id as userRolesDesignationsDepartment_departmentId, notifications.notification_id as userRolesDesignationsDepartment_notificationId,
                          
                       
                         
                          CONCAT_WS(' ', LEFT(designations.designation_name, 10), LEFT(roles.role_name, 10), LEFT(departments.department_name, 10)) AS  userRolesDesignationsDepartment_rolesDesignationsDepartmentName, user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate, 
                        user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate FROM user_devices LEFT JOIN user_roles_designations_department ON user_roles_designations_department.user_role_designation_department_id = user_devices.created_by AND user_roles_designations_department.status !='inactive' LEFT JOIN users ON (users.user_id = user_devices.user_id OR users.user_id = user_roles_designations_department.user_id) LEFT JOIN device_otp ON device_otp.user_device_id = user_devices.user_device_id AND device_otp.status !='inactive' LEFT JOIN user_device_notifications ON user_device_notifications.user_device_id = user_devices.user_device_id AND user_device_notifications.status !='inactive' LEFT JOIN roles_designations_department ON roles_designations_department.role_designation_department_id = user_roles_designations_department.role_designation_department_id AND roles_designations_department.status !='inactive' LEFT JOIN designations ON designations.designation_id = roles_designations_department.designation_id AND designations.status !='inactive' LEFT JOIN roles ON roles.role_id = roles_designations_department.role_id AND roles.status !='inactive' LEFT JOIN departments ON departments.department_id = roles_designations_department.department_id AND departments.status !='inactive' LEFT JOIN notifications ON (notifications.sent_to_user_role_designation_department_id = user_roles_designations_department.user_role_designation_department_id OR notifications.notification_id = user_device_notifications.notification_id) WHERE (user_roles_designations_department.user_role_designation_department_id = {{id}}  AND  user_roles_designations_department.status != 'inactive')
                          
                          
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
                              Add: async(req, decryptedPayload) => { return "INSERT INTO users (first_name, last_name, email, signIn_flag, phone_no, cnic, gender, father_name, image_attachment_id, address, date_of_birth, blood_group, translation_code_id, parent_id, religion , created_by, updated_by) VALUES ({{users_firstName}}, {{users_lastName}}, {{users_email}}, {{users_signInFlag}}, {{users_phoneNo}}, {{users_cnic}}, {{users_gender}}, {{users_fatherName}}, {{users_imageAttachmentId}}, {{users_address}}, {{users_dateOfBirth}}, {{users_bloodGroup}}, {{users_translationCodeId}}, {{users_parentId}}, {{users_religion}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE users SET first_name = {{users_firstName}}, last_name = {{users_lastName}}, email = {{users_email}}, signIn_flag = {{users_signInFlag}}, phone_no = {{users_phoneNo}}, cnic = {{users_cnic}}, gender = {{users_gender}}, father_name = {{users_fatherName}}, image_attachment_id = {{users_imageAttachmentId}}, address = {{users_address}}, date_of_birth = {{users_dateOfBirth}}, blood_group = {{users_bloodGroup}}, translation_code_id = {{users_translationCodeId}}, parent_id = {{users_parentId}}, religion = {{users_religion}}, created_by = {{users_createdBy}}, updated_by = {{users_updatedBy}} WHERE user_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, user_id as users_id,user_id as id, users.first_name as users_firstName, users.last_name as users_lastName, users.email as users_email, users.signIn_flag as users_signInFlag, users.phone_no as users_phoneNo, users.cnic as users_cnic, users.gender as users_gender, users.father_name as users_fatherName, users.image_attachment_id as users_imageAttachmentId, users.address as users_address, users.date_of_birth as users_dateOfBirth, users.blood_group as users_bloodGroup, users.translation_code_id as users_translationCodeId, users.parent_id as users_parentId, users.religion as users_religion  FROM users WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            user_devices.user_device_id as userDevices_id, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_id, users.user_id as users_id, device_otp.device_otp_id as deviceOtp_id, user_device_notifications.user_device_notification_id as userDeviceNotifications_id, roles_designations_department.role_designation_department_id as rolesDesignationsDepartment_id, designations.designation_id as designations_id, roles.role_id as roles_id, departments.department_id as departments_id, notifications.notification_id as notifications_id,
                        user_roles_designations_department.user_role_designation_department_id as id,
                       user_devices.device_name as  userRolesDesignationsDepartment_userDevicesName, user_roles_designations_department.user_role_designation_department_id as  userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.first_name as  userRolesDesignationsDepartment_usersName, device_otp.device_otp_id as  deviceOtp_deviceOtpId, user_device_notifications.user_device_notification_id as  userDeviceNotifications_userDeviceNotificationId, roles_designations_department.role_designation_department_id as  rolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_name as  userRolesDesignationsDepartment_designationsName, roles.role_name as  userRolesDesignationsDepartment_rolesName, departments.department_name as  userRolesDesignationsDepartment_departmentsName, notifications.notification_title as  userRolesDesignationsDepartment_notificationsName,

                          user_devices.user_device_id as userRolesDesignationsDepartment_userDeviceId, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.user_id as userRolesDesignationsDepartment_userId, device_otp.device_otp_id as userRolesDesignationsDepartment_deviceOtpId, user_device_notifications.user_device_notification_id as userRolesDesignationsDepartment_userDeviceNotificationId, roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_id as userRolesDesignationsDepartment_designationId, roles.role_id as userRolesDesignationsDepartment_roleId, departments.department_id as userRolesDesignationsDepartment_departmentId, notifications.notification_id as userRolesDesignationsDepartment_notificationId,
                          
                       
                         
                          CONCAT_WS(' ', LEFT(designations.designation_name, 10), LEFT(roles.role_name, 10), LEFT(departments.department_name, 10)) AS  userRolesDesignationsDepartment_rolesDesignationsDepartmentName, users.first_name as users_firstName, users.last_name as users_lastName, users.email as users_email, users.signIn_flag as users_signInFlag, users.phone_no as users_phoneNo, users.cnic as users_cnic, users.gender as users_gender, users.father_name as users_fatherName, users.image_attachment_id as users_imageAttachmentId, users.address as users_address, users.date_of_birth as users_dateOfBirth, users.blood_group as users_bloodGroup, users.translation_code_id as users_translationCodeId, users.parent_id as users_parentId, users.religion as users_religion, 
                        user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate FROM user_devices LEFT JOIN user_roles_designations_department ON user_roles_designations_department.user_role_designation_department_id = user_devices.created_by AND user_roles_designations_department.status !='inactive' LEFT JOIN users ON (users.user_id = user_devices.user_id OR users.user_id = user_roles_designations_department.user_id) LEFT JOIN device_otp ON device_otp.user_device_id = user_devices.user_device_id AND device_otp.status !='inactive' LEFT JOIN user_device_notifications ON user_device_notifications.user_device_id = user_devices.user_device_id AND user_device_notifications.status !='inactive' LEFT JOIN roles_designations_department ON roles_designations_department.role_designation_department_id = user_roles_designations_department.role_designation_department_id AND roles_designations_department.status !='inactive' LEFT JOIN designations ON designations.designation_id = roles_designations_department.designation_id AND designations.status !='inactive' LEFT JOIN roles ON roles.role_id = roles_designations_department.role_id AND roles.status !='inactive' LEFT JOIN departments ON departments.department_id = roles_designations_department.department_id AND departments.status !='inactive' LEFT JOIN notifications ON (notifications.sent_to_user_role_designation_department_id = user_roles_designations_department.user_role_designation_department_id OR notifications.notification_id = user_device_notifications.notification_id) WHERE (users.user_id = {{id}}  AND  users.status != 'inactive')
                          
                          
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
                              Add: async(req, decryptedPayload) => { return "INSERT INTO device_otp (user_device_id, otp, otp_failure_count , created_by, updated_by) VALUES ({{deviceOtp_userDeviceId}}, {{deviceOtp_otp}}, {{deviceOtp_otpFailureCount}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE device_otp SET user_device_id = {{deviceOtp_userDeviceId}}, otp = {{deviceOtp_otp}}, otp_failure_count = {{deviceOtp_otpFailureCount}}, created_by = {{deviceOtp_createdBy}}, updated_by = {{deviceOtp_updatedBy}} WHERE device_otp_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, device_otp_id as deviceOtp_id,device_otp_id as id, device_otp.user_device_id as deviceOtp_userDeviceId, device_otp.otp as deviceOtp_otp, device_otp.otp_failure_count as deviceOtp_otpFailureCount  FROM device_otp WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            user_devices.user_device_id as userDevices_id, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_id, users.user_id as users_id, device_otp.device_otp_id as deviceOtp_id, user_device_notifications.user_device_notification_id as userDeviceNotifications_id, roles_designations_department.role_designation_department_id as rolesDesignationsDepartment_id, designations.designation_id as designations_id, roles.role_id as roles_id, departments.department_id as departments_id, notifications.notification_id as notifications_id,
                        user_roles_designations_department.user_role_designation_department_id as id,
                       user_devices.device_name as  userRolesDesignationsDepartment_userDevicesName, user_roles_designations_department.user_role_designation_department_id as  userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.first_name as  userRolesDesignationsDepartment_usersName, device_otp.device_otp_id as  deviceOtp_deviceOtpId, user_device_notifications.user_device_notification_id as  userDeviceNotifications_userDeviceNotificationId, roles_designations_department.role_designation_department_id as  rolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_name as  userRolesDesignationsDepartment_designationsName, roles.role_name as  userRolesDesignationsDepartment_rolesName, departments.department_name as  userRolesDesignationsDepartment_departmentsName, notifications.notification_title as  userRolesDesignationsDepartment_notificationsName,

                          user_devices.user_device_id as userRolesDesignationsDepartment_userDeviceId, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.user_id as userRolesDesignationsDepartment_userId, device_otp.device_otp_id as userRolesDesignationsDepartment_deviceOtpId, user_device_notifications.user_device_notification_id as userRolesDesignationsDepartment_userDeviceNotificationId, roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_id as userRolesDesignationsDepartment_designationId, roles.role_id as userRolesDesignationsDepartment_roleId, departments.department_id as userRolesDesignationsDepartment_departmentId, notifications.notification_id as userRolesDesignationsDepartment_notificationId,
                          
                       
                         
                          CONCAT_WS(' ', LEFT(designations.designation_name, 10), LEFT(roles.role_name, 10), LEFT(departments.department_name, 10)) AS  userRolesDesignationsDepartment_rolesDesignationsDepartmentName, device_otp.user_device_id as deviceOtp_userDeviceId, device_otp.otp as deviceOtp_otp, device_otp.otp_failure_count as deviceOtp_otpFailureCount, 
                        user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate FROM user_devices LEFT JOIN user_roles_designations_department ON user_roles_designations_department.user_role_designation_department_id = user_devices.created_by AND user_roles_designations_department.status !='inactive' LEFT JOIN users ON (users.user_id = user_devices.user_id OR users.user_id = user_roles_designations_department.user_id) LEFT JOIN device_otp ON device_otp.user_device_id = user_devices.user_device_id AND device_otp.status !='inactive' LEFT JOIN user_device_notifications ON user_device_notifications.user_device_id = user_devices.user_device_id AND user_device_notifications.status !='inactive' LEFT JOIN roles_designations_department ON roles_designations_department.role_designation_department_id = user_roles_designations_department.role_designation_department_id AND roles_designations_department.status !='inactive' LEFT JOIN designations ON designations.designation_id = roles_designations_department.designation_id AND designations.status !='inactive' LEFT JOIN roles ON roles.role_id = roles_designations_department.role_id AND roles.status !='inactive' LEFT JOIN departments ON departments.department_id = roles_designations_department.department_id AND departments.status !='inactive' LEFT JOIN notifications ON (notifications.sent_to_user_role_designation_department_id = user_roles_designations_department.user_role_designation_department_id OR notifications.notification_id = user_device_notifications.notification_id) WHERE (device_otp.device_otp_id = {{id}}  AND  device_otp.status != 'inactive')
                          
                          
                          ` },
                                        
                                  Delete: async(req, decryptedPayload) => { return "UPDATE device_otp SET status = 'inactive' WHERE device_otp_id = {{id}}"}    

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
                        successMessage: "device_otp Grouped CRUD Hit successfully!",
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
                              Add: async(req, decryptedPayload) => { return "INSERT INTO user_device_notifications (user_device_id, notification_id , created_by, updated_by) VALUES ({{userDeviceNotifications_userDeviceId}}, {{userDeviceNotifications_notificationId}}, {{actionPerformerURDD}}, {{actionPerformerURDD}})"},
                              
                              Update: async(req, decryptedPayload) => { return "UPDATE user_device_notifications SET user_device_id = {{userDeviceNotifications_userDeviceId}}, notification_id = {{userDeviceNotifications_notificationId}}, created_by = {{userDeviceNotifications_createdBy}}, updated_by = {{userDeviceNotifications_updatedBy}} WHERE user_device_notification_id = {{id}}"},
                              
                              List: async(req, decryptedPayload) => { return "SELECT COUNT(*) OVER () AS table_count, user_device_notification_id as userDeviceNotifications_id,user_device_notification_id as id, user_device_notifications.user_device_id as userDeviceNotifications_userDeviceId, user_device_notifications.notification_id as userDeviceNotifications_notificationId  FROM user_device_notifications WHERE status != 'inactive'"},
                                
                              View: async(req, decryptedPayload) => { return `
                              SELECT 
                            user_devices.user_device_id as userDevices_id, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_id, users.user_id as users_id, device_otp.device_otp_id as deviceOtp_id, user_device_notifications.user_device_notification_id as userDeviceNotifications_id, roles_designations_department.role_designation_department_id as rolesDesignationsDepartment_id, designations.designation_id as designations_id, roles.role_id as roles_id, departments.department_id as departments_id, notifications.notification_id as notifications_id,
                        user_roles_designations_department.user_role_designation_department_id as id,
                       user_devices.device_name as  userRolesDesignationsDepartment_userDevicesName, user_roles_designations_department.user_role_designation_department_id as  userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.first_name as  userRolesDesignationsDepartment_usersName, device_otp.device_otp_id as  deviceOtp_deviceOtpId, user_device_notifications.user_device_notification_id as  userDeviceNotifications_userDeviceNotificationId, roles_designations_department.role_designation_department_id as  rolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_name as  userRolesDesignationsDepartment_designationsName, roles.role_name as  userRolesDesignationsDepartment_rolesName, departments.department_name as  userRolesDesignationsDepartment_departmentsName, notifications.notification_title as  userRolesDesignationsDepartment_notificationsName,

                          user_devices.user_device_id as userRolesDesignationsDepartment_userDeviceId, user_roles_designations_department.user_role_designation_department_id as userRolesDesignationsDepartment_userRoleDesignationDepartmentId, users.user_id as userRolesDesignationsDepartment_userId, device_otp.device_otp_id as userRolesDesignationsDepartment_deviceOtpId, user_device_notifications.user_device_notification_id as userRolesDesignationsDepartment_userDeviceNotificationId, roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, designations.designation_id as userRolesDesignationsDepartment_designationId, roles.role_id as userRolesDesignationsDepartment_roleId, departments.department_id as userRolesDesignationsDepartment_departmentId, notifications.notification_id as userRolesDesignationsDepartment_notificationId,
                          
                       
                         
                          CONCAT_WS(' ', LEFT(designations.designation_name, 10), LEFT(roles.role_name, 10), LEFT(departments.department_name, 10)) AS  userRolesDesignationsDepartment_rolesDesignationsDepartmentName, user_device_notifications.user_device_id as userDeviceNotifications_userDeviceId, user_device_notifications.notification_id as userDeviceNotifications_notificationId, 
                        user_roles_designations_department.role_designation_department_id as userRolesDesignationsDepartment_roleDesignationDepartmentId, user_roles_designations_department.user_id as userRolesDesignationsDepartment_userId, user_roles_designations_department.start_date as userRolesDesignationsDepartment_startDate, user_roles_designations_department.end_date as userRolesDesignationsDepartment_endDate FROM user_devices LEFT JOIN user_roles_designations_department ON user_roles_designations_department.user_role_designation_department_id = user_devices.created_by AND user_roles_designations_department.status !='inactive' LEFT JOIN users ON (users.user_id = user_devices.user_id OR users.user_id = user_roles_designations_department.user_id) LEFT JOIN device_otp ON device_otp.user_device_id = user_devices.user_device_id AND device_otp.status !='inactive' LEFT JOIN user_device_notifications ON user_device_notifications.user_device_id = user_devices.user_device_id AND user_device_notifications.status !='inactive' LEFT JOIN roles_designations_department ON roles_designations_department.role_designation_department_id = user_roles_designations_department.role_designation_department_id AND roles_designations_department.status !='inactive' LEFT JOIN designations ON designations.designation_id = roles_designations_department.designation_id AND designations.status !='inactive' LEFT JOIN roles ON roles.role_id = roles_designations_department.role_id AND roles.status !='inactive' LEFT JOIN departments ON departments.department_id = roles_designations_department.department_id AND departments.status !='inactive' LEFT JOIN notifications ON (notifications.sent_to_user_role_designation_department_id = user_roles_designations_department.user_role_designation_department_id OR notifications.notification_id = user_device_notifications.notification_id) WHERE (user_device_notifications.user_device_notification_id = {{id}}  AND  user_device_notifications.status != 'inactive')
                          
                          
                          ` },
                                        
                                  Delete: async(req, decryptedPayload) => { return "UPDATE user_device_notifications SET status = 'inactive' WHERE user_device_notification_id = {{id}}"}    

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
                        successMessage: "user_device_notifications Grouped CRUD Hit successfully!",
                        errorMessage: "Failed to retrieve task_history.",
                      },
                    }
                    
                  ],
                },
              },
            ],
          },
        };
        module.exports = {GroupedCrudsUser_devices_object}