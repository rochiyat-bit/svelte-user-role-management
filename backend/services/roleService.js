const { Role, Permission, User, RolePermission } = require('../models');
const AuditService = require('./auditService');

class RoleService {
  /**
   * Get all roles
   * @param {Boolean} includePermissions - Whether to include permissions
   * @returns {Promise<Array>}
   */
  static async getAllRoles(includePermissions = true) {
    const include = [];

    if (includePermissions) {
      include.push({
        model: Permission,
        as: 'permissions',
        through: { attributes: [] }
      });
    }

    const roles = await Role.findAll({
      include,
      order: [['created_at', 'ASC']]
    });

    return roles;
  }

  /**
   * Get role by ID
   * @param {String} roleId - Role ID
   * @returns {Promise<Role>}
   */
  static async getRoleById(roleId) {
    const role = await Role.findByPk(roleId, {
      include: [
        {
          model: Permission,
          as: 'permissions',
          through: { attributes: [] }
        }
      ]
    });

    if (!role) {
      throw new Error('Role not found');
    }

    return role;
  }

  /**
   * Create new role
   * @param {Object} roleData - Role data
   * @param {String} creatorId - ID of user creating role
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Role>}
   */
  static async createRole(roleData, creatorId, requestInfo = {}) {
    const { name, slug, description, permission_ids } = roleData;

    // Check if role already exists
    const existingRole = await Role.findOne({
      where: { slug }
    });

    if (existingRole) {
      throw new Error('Role with this slug already exists');
    }

    // Create role
    const role = await Role.create({
      name,
      slug,
      description,
      is_system_role: false
    });

    // Assign permissions if provided
    if (permission_ids && permission_ids.length > 0) {
      const permissions = await Permission.findAll({
        where: { id: permission_ids }
      });

      for (const permission of permissions) {
        await RolePermission.create({
          role_id: role.id,
          permission_id: permission.id
        });
      }
    }

    // Create audit log
    await AuditService.createLog({
      userId: creatorId,
      action: 'role.created',
      entityType: 'role',
      entityId: role.id,
      newValues: {
        name: role.name,
        slug: role.slug,
        description: role.description
      },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return this.getRoleById(role.id);
  }

  /**
   * Update role
   * @param {String} roleId - Role ID
   * @param {Object} updateData - Data to update
   * @param {String} updaterId - ID of user performing update
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Role>}
   */
  static async updateRole(roleId, updateData, updaterId, requestInfo = {}) {
    const role = await Role.findByPk(roleId);

    if (!role) {
      throw new Error('Role not found');
    }

    if (role.is_system_role) {
      throw new Error('Cannot update system role');
    }

    // Store old values for audit log
    const oldValues = {
      name: role.name,
      slug: role.slug,
      description: role.description
    };

    // Check for unique constraints if updating slug
    if (updateData.slug && updateData.slug !== role.slug) {
      const existingRole = await Role.findOne({
        where: { slug: updateData.slug }
      });
      if (existingRole) {
        throw new Error('Role with this slug already exists');
      }
    }

    // Update role
    await role.update({
      ...(updateData.name && { name: updateData.name }),
      ...(updateData.slug && { slug: updateData.slug }),
      ...(updateData.description !== undefined && { description: updateData.description })
    });

    // Create audit log
    await AuditService.createLog({
      userId: updaterId,
      action: 'role.updated',
      entityType: 'role',
      entityId: role.id,
      oldValues,
      newValues: {
        name: role.name,
        slug: role.slug,
        description: role.description
      },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return this.getRoleById(role.id);
  }

  /**
   * Delete role
   * @param {String} roleId - Role ID
   * @param {String} deleterId - ID of user performing delete
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Boolean>}
   */
  static async deleteRole(roleId, deleterId, requestInfo = {}) {
    const role = await Role.findByPk(roleId);

    if (!role) {
      throw new Error('Role not found');
    }

    if (role.is_system_role) {
      throw new Error('Cannot delete system role');
    }

    // Check if role is assigned to any users
    const userCount = await role.countUsers();
    if (userCount > 0) {
      throw new Error(`Cannot delete role. It is assigned to ${userCount} user(s)`);
    }

    const oldValues = {
      name: role.name,
      slug: role.slug,
      description: role.description
    };

    await role.destroy();

    // Create audit log
    await AuditService.createLog({
      userId: deleterId,
      action: 'role.deleted',
      entityType: 'role',
      entityId: roleId,
      oldValues,
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return true;
  }

  /**
   * Assign permission to role
   * @param {String} roleId - Role ID
   * @param {String} permissionId - Permission ID
   * @param {String} assignerId - ID of user assigning permission
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Boolean>}
   */
  static async assignPermission(roleId, permissionId, assignerId, requestInfo = {}) {
    const role = await Role.findByPk(roleId);
    const permission = await Permission.findByPk(permissionId);

    if (!role) {
      throw new Error('Role not found');
    }

    if (!permission) {
      throw new Error('Permission not found');
    }

    // Check if permission already assigned
    const existing = await RolePermission.findOne({
      where: { role_id: roleId, permission_id: permissionId }
    });

    if (existing) {
      throw new Error('Permission already assigned to role');
    }

    await RolePermission.create({
      role_id: roleId,
      permission_id: permissionId
    });

    await AuditService.createLog({
      userId: assignerId,
      action: 'role.permission.assigned',
      entityType: 'role',
      entityId: roleId,
      newValues: { permission_id: permissionId, permission_slug: permission.slug },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return true;
  }

  /**
   * Remove permission from role
   * @param {String} roleId - Role ID
   * @param {String} permissionId - Permission ID
   * @param {String} removerId - ID of user removing permission
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Boolean>}
   */
  static async removePermission(roleId, permissionId, removerId, requestInfo = {}) {
    const rolePermission = await RolePermission.findOne({
      where: { role_id: roleId, permission_id: permissionId },
      include: [{ model: Permission, as: 'permission' }]
    });

    if (!rolePermission) {
      throw new Error('Permission assignment not found');
    }

    const permissionSlug = rolePermission.permission.slug;
    await rolePermission.destroy();

    await AuditService.createLog({
      userId: removerId,
      action: 'role.permission.removed',
      entityType: 'role',
      entityId: roleId,
      oldValues: { permission_id: permissionId, permission_slug: permissionSlug },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return true;
  }

  /**
   * Get role's permissions
   * @param {String} roleId - Role ID
   * @returns {Promise<Array>}
   */
  static async getRolePermissions(roleId) {
    const role = await Role.findByPk(roleId, {
      include: [
        {
          model: Permission,
          as: 'permissions',
          through: { attributes: [] }
        }
      ]
    });

    if (!role) {
      throw new Error('Role not found');
    }

    return role.permissions;
  }

  /**
   * Get users with this role
   * @param {String} roleId - Role ID
   * @returns {Promise<Array>}
   */
  static async getRoleUsers(roleId) {
    const role = await Role.findByPk(roleId, {
      include: [
        {
          model: User,
          as: 'users',
          through: { attributes: ['assigned_at', 'expires_at'] }
        }
      ]
    });

    if (!role) {
      throw new Error('Role not found');
    }

    return role.users;
  }
}

module.exports = RoleService;
