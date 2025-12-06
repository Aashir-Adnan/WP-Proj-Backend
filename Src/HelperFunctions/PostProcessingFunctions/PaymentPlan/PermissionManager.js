const logMessage = require("../../../../Services/SysFunctions/LogFunctions/consoleLog");
const { executeQuery } = require("../../../../Services/Integrations/Database/queryExecution");
const { projectDB } = require("../../../../Services/Integrations/Database/projectDb");

/**
 * Permission Manager - Handles all permission operations for the simplified system
 * Services = Permissions (consumable, non-consumable, lifetime)
 * Portal only assigns permissions, child apps handle usage
 */
class PermissionManager {
  // Safely parse services JSON, accepting legacy JS-style objects
  static safeParseServices(raw) {
    try {
      if (!raw) return {};
      if (typeof raw === "object") return raw;
      if (typeof raw !== "string") return {};
      
      let trimmed = raw.trim();
      logMessage([`🔍 Parsing services: "${trimmed}"`]);
      
      // Handle double-escaped JSON strings - check for escaped quotes anywhere in the string
      if (trimmed.includes('\\"')) {
        logMessage([`🔍 Detected escaped quotes, attempting double-parse`]);
        try {
          // First parse to unescape the quotes
          const once = JSON.parse(trimmed);
          logMessage([`🔍 First parse result:`, once]);
          // Second parse to get the actual object/array
          const result = JSON.parse(once);
          logMessage([`🔍 Final double-escaped result:`, result]);
          return result;
        } catch (e) {
          logMessage([`🔍 Double-escaped parse failed:`, e.message]);
          /* fall through to other methods */
        }
      }
      
      // Try direct parse first
      try {
        const result = JSON.parse(trimmed);
        logMessage([`🔍 Direct parse successful:`, result]);
        return result;
      } catch (e) {
        logMessage([`🔍 Direct parse failed:`, e.message]);
        
        // Try with some basic cleanup
        let cleaned = trimmed
          .replace(/^\uFEFF/, "") // Remove BOM
          .replace(/,\s*([\]}])/g, "$1"); // Remove trailing commas
        
        try {
          const result = JSON.parse(cleaned);
          logMessage([`🔍 Cleaned parse successful:`, result]);
          return result;
        } catch (e2) {
          logMessage([`🔍 Cleaned parse also failed:`, e2.message]);
          
          // Last resort: try to manually unescape quotes
          try {
            let manualUnescape = trimmed.replace(/\\"/g, '"');
            logMessage([`🔍 Manual unescape attempt:`, manualUnescape]);
            const result = JSON.parse(manualUnescape);
            logMessage([`🔍 Manual unescape successful:`, result]);
            return result;
          } catch (e3) {
            logMessage([`🔍 Manual unescape also failed:`, e3.message]);
            return {};
          }
        }
      }
    } catch (err) {
      logMessage([`🔍 SafeParseServices error:`, err.message]);
      return {};
    }
  }

  /**
   * Main method to assign plan permissions to user
   * @param {Object} connection - Database connection
   * @param {number} urdd_id - User ID
   * @param {number} plan_id - Plan ID
   * @param {boolean} is_renewal - Whether this is a renewal
   * @returns {Promise<Object>} Assignment result
   */
  static async assignPlanPermissions(
    connection,
    urdd_id,
    plan_id,
    is_renewal = false
  ) {
    try {
      logMessage([`🔐 PermissionManager: Assigning permissions for plan ${plan_id} to user ${urdd_id}`]);

      // Get plan details with services
      const planData = await this.getPlanData(connection, plan_id);
      if (!planData) {
        throw new Error(`Plan ${plan_id} not found`);
      }

      const services = this.safeParseServices(planData.services || "{}");
      
      // 🔍 DEBUG: Services parsing
      logMessage([`🔍 Raw services from database:`, planData.services]);
      logMessage([`🔍 Services type:`, typeof planData.services]);
      logMessage([`🔍 Parsed services:`, services]);
      logMessage([`🔍 Is array?`, Array.isArray(services)]);
      logMessage([`🔍 Services length:`, Array.isArray(services) ? services.length : 'N/A']);
      
      const assignedPermissions = [];
      const skippedPermissions = [];

      // Handle both array and object formats for services
      let servicesToProcess = {};
      if (Array.isArray(services)) {
        logMessage([`🔄 Converting array format services for plan ${plan_id}:`,
          services]);
        // Convert array format to object format
        services.forEach((serviceItem, index) => {
          if (serviceItem.service && serviceItem.service.value) {
            const serviceName = serviceItem.service.value;
            const serviceType = serviceItem.type?.value || "consumable";
            const creditsPerUse = serviceItem.creditsPerUser || 0;

            servicesToProcess[serviceName] = {
              type: serviceType,
              credits_per_use: parseInt(creditsPerUse) || 0,
            };
            logMessage([`✅ Converted service: ${serviceName} (${serviceType})`]);
          }
        });
      } else {
        logMessage([`📋 Using object format services for plan ${plan_id}:`,
          services]);
        // Use object format as-is
        servicesToProcess = services;
      }

      logMessage([` Final services to process:`, servicesToProcess]);

      // Process each service as a permission
      for (const [serviceName, serviceConfig] of Object.entries(
        servicesToProcess
      )) {
        try {
          // Use plain service name as canonical permission name
          const permissionName = serviceName;
          const isLifetime = serviceConfig.type === "lifetime";

          // Check if permission already exists for user (avoid duplicates)
          const existingPermission = await this.checkExistingPermission(
            connection,
            urdd_id,
            permissionName
          );

          if (existingPermission) {
            if (isLifetime) {
              logMessage([`  Skipping lifetime permission '${permissionName}' - already exists`]);
              skippedPermissions.push({
                permission: permissionName,
                reason: "lifetime_already_exists",
              });
              continue;
            } else {
              // For subscription-based permissions, update the existing one
              await this.updateSubscriptionPermission(
                connection,
                urdd_id,
                permissionName,
                serviceConfig
              );
              assignedPermissions.push({
                permission: permissionName,
                action: "updated",
              });
              logMessage([` Updated subscription permission '${permissionName}'`]);
            }
          } else {
            // Create new permission
            await this.createPermission(
              connection,
              urdd_id,
              permissionName,
              serviceConfig,
              isLifetime
            );
            assignedPermissions.push({
              permission: permissionName,
              action: "created",
            });
            logMessage([` Created permission '${permissionName}'`]);
          }
        } catch (serviceError) {
          console.error(
            ` Error processing service '${serviceName}':`,
            serviceError.message
          );
          skippedPermissions.push({
            permission: serviceName,
            reason: "error",
            error: serviceError.message,
          });
        }
      }

      logMessage([` PermissionManager: Assigned ${assignedPermissions.length} permissions, skipped ${skippedPermissions.length}`]);

      return {
        success: true,
        assigned_permissions: assignedPermissions,
        skipped_permissions: skippedPermissions,
        plan_name: planData.name,
        total_services: Object.keys(servicesToProcess).length,
      };
    } catch (error) {
      console.error("PermissionManager Error:", error);
      throw new Error(`Permission assignment failed: ${error.message}`);
    }
  }

  /**
   * Revoke plan permissions from user
   * @param {Object} connection - Database connection
   * @param {number} urdd_id - User ID
   * @param {number} plan_id - Plan ID
   * @returns {Promise<Object>} Revocation result
   */
  static async revokePlanPermissions(connection, urdd_id, plan_id) {
    try {
      logMessage([` PermissionManager: Revoking permissions for plan ${plan_id} from user ${urdd_id}`]);

      // Get plan details with services
      const planData = await this.getPlanData(connection, plan_id);
      if (!planData) {
        throw new Error(`Plan ${plan_id} not found`);
      }

      const services = this.safeParseServices(planData.services || "{}");
      const revokedPermissions = [];
      const skippedPermissions = [];

      // Handle both array and object formats for services
      let servicesToProcess = {};
      if (Array.isArray(services)) {
        // Convert array format to object format
        services.forEach((serviceItem) => {
          if (serviceItem.service && serviceItem.service.value) {
            const serviceName = serviceItem.service.value;
            const serviceType = serviceItem.type?.value || "consumable";

            servicesToProcess[serviceName] = {
              type: serviceType,
            };
          }
        });
      } else {
        // Use object format as-is
        servicesToProcess = services;
      }

      // Process each service as a permission
      for (const [serviceName, serviceConfig] of Object.entries(
        servicesToProcess
      )) {
        try {
          // Use plain service name as canonical permission name
          const permissionName = serviceName;

          // Check if permission exists for user
          const existingPermission = await this.checkExistingPermission(
            connection,
            urdd_id,
            permissionName
          );

          if (existingPermission) {
            // Revoke the permission
            await this.revokePermission(connection, urdd_id, permissionName);
            revokedPermissions.push({
              permission: permissionName,
              action: "revoked",
            });
            logMessage([` Revoked permission '${permissionName}'`]);
          } else {
            skippedPermissions.push({
              permission: permissionName,
              reason: "not_found",
            });
          }
        } catch (serviceError) {
          console.error(
            ` Error revoking service '${serviceName}':`,
            serviceError.message
          );
          skippedPermissions.push({
            permission: serviceName,
            reason: "error",
            error: serviceError.message,
          });
        }
      }

      logMessage([` PermissionManager: Revoked ${revokedPermissions.length} permissions, skipped ${skippedPermissions.length}`]);

      return {
        success: true,
        revoked_permissions: revokedPermissions,
        skipped_permissions: skippedPermissions,
        plan_name: planData.name,
        total_services: Object.keys(servicesToProcess).length,
      };
    } catch (error) {
      console.error("PermissionManager Revocation Error:", error);
      throw new Error(`Permission revocation failed: ${error.message}`);
    }
  }

  /**
   * Get plan data with services
   * @param {Object} connection - Database connection
   * @param {number} plan_id - Plan ID
   * @returns {Promise<Object|null>} Plan data
   */
  static async getPlanData(connection, plan_id) {
    const planQuery = `
      SELECT id, name, services, price, duration_type
      FROM plans 
      WHERE id = ? AND is_active = 1
    `;

    const result = await executeQuery(planQuery, [plan_id], connection, false);
    
    if (result.length > 0) {
      logMessage([`🔍 Plan ${plan_id} data retrieved:`, {
        id: result[0].id,
        name: result[0].name,
        services: result[0].services,
        price: result[0].price,
        duration_type: result[0].duration_type
      }]);
      return result[0];
    } else {
      logMessage([` Plan ${plan_id} not found or inactive`]);
      return null;
    }
  }

  /**
   * Generate permission name from service name and type
   * @param {string} serviceName - Service name
   * @param {string} serviceType - Service type (consumable, non-consumable, lifetime)
   * @returns {string} Permission name
   */
  static getPermissionName(serviceName, serviceType) {
    // Deprecated: kept for compatibility of callers, but returns plain name.
    return serviceName;
  }

  /**
   * Check if permission already exists for user
   * @param {Object} connection - Database connection
   * @param {number} urdd_id - User ID
   * @param {string} permissionName - Permission name
   * @returns {Promise<Object|null>} Existing permission or null
   */
  static async checkExistingPermission(connection, urdd_id, permissionName) {
    const query = `
      SELECT urdp.*, p.permission_name
      FROM user_role_designation_permissions urdp
      INNER JOIN permissions p ON urdp.permission_id = p.permission_id
      WHERE urdp.user_role_designation_department_id = ? 
      AND p.permission_name = ?
      AND urdp.status = 'active'
    `;

    const result = await executeQuery(
      query,
      [urdd_id, permissionName],
      connection,
      false
    );

    return result.length > 0 ? result[0] : null;
  }

  /**
   * Create a new permission for user
   * @param {Object} connection - Database connection
   * @param {number} urdd_id - User ID
   * @param {string} permissionName - Permission name
   * @param {Object} serviceConfig - Service configuration
   * @param {boolean} isLifetime - Whether this is a lifetime permission
   * @returns {Promise<void>}
   */
  static async createPermission(
    connection,
    urdd_id,
    permissionName,
    serviceConfig,
    isLifetime
  ) {
    // First, ensure the permission exists in the permissions table
    const permissionId = await this.ensurePermissionExists(
      connection,
      permissionName,
      serviceConfig
    );

    // Create the user permission
    const insertQuery = `
      INSERT INTO user_role_designation_permissions 
      (user_role_designation_department_id, permission_id, status, created_at)
      VALUES (?, ?, 'active', NOW())
    `;

    await executeQuery(insertQuery, [urdd_id, permissionId], connection, false);
  }

  /**
   * Update existing subscription permission
   * @param {Object} connection - Database connection
   * @param {number} urdd_id - User ID
   * @param {string} permissionName - Permission name
   * @param {Object} serviceConfig - Service configuration
   * @returns {Promise<void>}
   */
  static async updateSubscriptionPermission(
    connection,
    urdd_id,
    permissionName,
    serviceConfig
  ) {
    // Update the existing permission
    const updateQuery = `
      UPDATE user_role_designation_permissions 
      SET updated_at = NOW()
      WHERE user_role_designation_department_id = ? 
      AND permission_id = (
        SELECT permission_id FROM permissions WHERE permission_name = ?
      )
    `;

    await executeQuery(
      updateQuery,
      [urdd_id, permissionName],
      connection,
      false
    );
  }

  /**
   * Revoke permission from user
   * @param {Object} connection - Database connection
   * @param {number} urdd_id - User ID
   * @param {string} permissionName - Permission name
   * @returns {Promise<void>}
   */
  static async revokePermission(connection, urdd_id, permissionName) {
    const updateQuery = `
      UPDATE user_role_designation_permissions 
      SET status = 'inactive', updated_at = NOW()
      WHERE user_role_designation_department_id = ? 
      AND permission_id = (
        SELECT permission_id FROM permissions WHERE permission_name = ?
      )
    `;

    await executeQuery(
      updateQuery,
      [urdd_id, permissionName],
      connection,
      false
    );
  }

  /**
   * Ensure permission exists in permissions table
   * @param {Object} connection - Database connection
   * @param {string} permissionName - Permission name
   * @param {Object} serviceConfig - Service configuration
   * @returns {Promise<number>} Permission ID
   */
  static async ensurePermissionExists(
    connection,
    permissionName,
    serviceConfig
  ) {
    // Check if permission already exists (plain name only)
    const checkQuery = `
      SELECT permission_id FROM permissions WHERE permission_name = ?
    `;

    const existing = await executeQuery(
      checkQuery,
      [permissionName],
      connection,
      false
    );

    if (existing.length > 0) {
      return existing[0].permission_id;
    }

    // Create new permission with plain name
    const insertQuery = `
      INSERT INTO permissions (permission_name, status, created_at)
      VALUES (?, 'active', NOW())
    `;

    const result = await executeQuery(
      insertQuery,
      [permissionName],
      connection,
      false
    );

    return result.insertId;
  }
}

module.exports = PermissionManager;