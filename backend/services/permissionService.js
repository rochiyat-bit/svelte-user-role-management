const { Permission, Role } = require('../models');
const AuditService = require('./auditService');

class PermissionService {
  /**
   * Get all permissions, optionally grouped by module
   * @param {Boolean} groupByModule - Whether to group permissions by module
   * @returns {Promise<Array|Object>}
   */
  static async getAllPermissions(groupByModule = false) {
    const permissions = await Permission.findAll({
      order: [['module', 'ASC'], ['name', 'ASC']]
    });

    if (groupByModule) {
      const grouped = {};
      permissions.forEach(permission => {
        if (!grouped[permission.module]) {
          grouped[permission.module] = [];
        }
        grouped[permission.module].push(permission);
      });
      return grouped;
    }

    return permissions;
  }

  /**
   * Get permission by ID
   * @param {String} permissionId - Permission ID
   * @returns {Promise<Permission>}
   */
  static async getPermissionById(permissionId) {
    const permission = await Permission.findByPk(permissionId, {
      include: [
        {
          model: Role,
          as: 'roles',
          through: { attributes: [] }
        }
      ]
    });

    if (!permission) {
      throw new Error('Permission not found');
    }

    return permission;
  }

  /**
   * Create new permission
   * @param {Object} permissionData - Permission data
   * @param {String} creatorId - ID of user creating permission
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Permission>}
   */
  static async createPermission(permissionData, creatorId, requestInfo = {}) {
    const { name, slug, module, description } = permissionData;

    // Check if permission already exists
    const existingPermission = await Permission.findOne({
      where: { slug }
    });

    if (existingPermission) {
      throw new Error('Permission with this slug already exists');
    }

    // Create permission
    const permission = await Permission.create({
      name,
      slug,
      module,
      description
    });

    // Create audit log
    await AuditService.createLog({
      userId: creatorId,
      action: 'permission.created',
      entityType: 'permission',
      entityId: permission.id,
      newValues: {
        name: permission.name,
        slug: permission.slug,
        module: permission.module,
        description: permission.description
      },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return permission;
  }

  /**
   * Update permission
   * @param {String} permissionId - Permission ID
   * @param {Object} updateData - Data to update
   * @param {String} updaterId - ID of user performing update
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Permission>}
   */
  static async updatePermission(permissionId, updateData, updaterId, requestInfo = {}) {
    const permission = await Permission.findByPk(permissionId);

    if (!permission) {
      throw new Error('Permission not found');
    }

    // Store old values for audit log
    const oldValues = {
      name: permission.name,
      slug: permission.slug,
      module: permission.module,
      description: permission.description
    };

    // Check for unique constraints if updating slug
    if (updateData.slug && updateData.slug !== permission.slug) {
      const existingPermission = await Permission.findOne({
        where: { slug: updateData.slug }
      });
      if (existingPermission) {
        throw new Error('Permission with this slug already exists');
      }
    }

    // Update permission
    await permission.update({
      ...(updateData.name && { name: updateData.name }),
      ...(updateData.slug && { slug: updateData.slug }),
      ...(updateData.module && { module: updateData.module }),
      ...(updateData.description !== undefined && { description: updateData.description })
    });

    // Create audit log
    await AuditService.createLog({
      userId: updaterId,
      action: 'permission.updated',
      entityType: 'permission',
      entityId: permission.id,
      oldValues,
      newValues: {
        name: permission.name,
        slug: permission.slug,
        module: permission.module,
        description: permission.description
      },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return permission;
  }

  /**
   * Delete permission
   * @param {String} permissionId - Permission ID
   * @param {String} deleterId - ID of user performing delete
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Boolean>}
   */
  static async deletePermission(permissionId, deleterId, requestInfo = {}) {
    const permission = await Permission.findByPk(permissionId);

    if (!permission) {
      throw new Error('Permission not found');
    }

    // Check if permission is assigned to any roles
    const roleCount = await permission.countRoles();
    if (roleCount > 0) {
      throw new Error(`Cannot delete permission. It is assigned to ${roleCount} role(s)`);
    }

    const oldValues = {
      name: permission.name,
      slug: permission.slug,
      module: permission.module,
      description: permission.description
    };

    await permission.destroy();

    // Create audit log
    await AuditService.createLog({
      userId: deleterId,
      action: 'permission.deleted',
      entityType: 'permission',
      entityId: permissionId,
      oldValues,
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return true;
  }
}

module.exports = PermissionService;
