const { User, Role, Permission, UserRole } = require('../models');
const { Op } = require('sequelize');
const AuditService = require('./auditService');

class UserService {
  /**
   * Get all users with pagination, filtering, and search
   * @param {Object} options - Query options
   * @returns {Promise<Object>}
   */
  static async getAllUsers(options = {}) {
    const {
      page = 1,
      limit = 10,
      search = '',
      role = '',
      status = '',
      sortBy = 'created_at',
      order = 'DESC'
    } = options;

    const offset = (page - 1) * limit;
    const where = {};

    // Search by username, email, or full_name
    if (search) {
      where[Op.or] = [
        { username: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { full_name: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Filter by status
    if (status === 'active') {
      where.is_active = true;
    } else if (status === 'inactive') {
      where.is_active = false;
    }

    const include = [
      {
        model: Role,
        as: 'roles',
        through: { attributes: [] }
      }
    ];

    // Filter by role
    if (role) {
      include[0].where = { slug: role };
      include[0].required = true;
    }

    const { rows: users, count: total } = await User.findAndCountAll({
      where,
      include,
      distinct: true,
      order: [[sortBy, order]],
      limit,
      offset
    });

    return {
      users,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    };
  }

  /**
   * Get user by ID
   * @param {String} userId - User ID
   * @returns {Promise<User>}
   */
  static async getUserById(userId) {
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Role,
          as: 'roles',
          through: { attributes: ['assigned_at', 'expires_at'] },
          include: [
            {
              model: Permission,
              as: 'permissions',
              through: { attributes: [] }
            }
          ]
        }
      ]
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  /**
   * Create new user
   * @param {Object} userData - User data
   * @param {String} creatorId - ID of user creating this user
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<User>}
   */
  static async createUser(userData, creatorId, requestInfo = {}) {
    const { username, email, password, full_name, is_active, role_ids } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ username }, { email }]
      }
    });

    if (existingUser) {
      if (existingUser.username === username) {
        throw new Error('Username already exists');
      }
      if (existingUser.email === email) {
        throw new Error('Email already exists');
      }
    }

    // Create user
    const user = await User.create({
      username,
      email,
      password, // Will be hashed by model hook
      full_name,
      is_active: is_active !== undefined ? is_active : true
    });

    // Assign roles if provided
    if (role_ids && role_ids.length > 0) {
      const roles = await Role.findAll({
        where: { id: role_ids }
      });

      for (const role of roles) {
        await UserRole.create({
          user_id: user.id,
          role_id: role.id,
          assigned_by: creatorId
        });
      }
    }

    // Create audit log
    await AuditService.createLog({
      userId: creatorId,
      action: 'user.created',
      entityType: 'user',
      entityId: user.id,
      newValues: {
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        is_active: user.is_active
      },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return this.getUserById(user.id);
  }

  /**
   * Update user
   * @param {String} userId - User ID
   * @param {Object} updateData - Data to update
   * @param {String} updaterId - ID of user performing update
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<User>}
   */
  static async updateUser(userId, updateData, updaterId, requestInfo = {}) {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Store old values for audit log
    const oldValues = {
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      is_active: user.is_active,
      avatar_url: user.avatar_url
    };

    // Check for unique constraints if updating username or email
    if (updateData.username && updateData.username !== user.username) {
      const existingUser = await User.findOne({
        where: { username: updateData.username }
      });
      if (existingUser) {
        throw new Error('Username already exists');
      }
    }

    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await User.findOne({
        where: { email: updateData.email }
      });
      if (existingUser) {
        throw new Error('Email already exists');
      }
    }

    // Update user
    await user.update({
      ...(updateData.username && { username: updateData.username }),
      ...(updateData.email && { email: updateData.email }),
      ...(updateData.full_name !== undefined && { full_name: updateData.full_name }),
      ...(updateData.is_active !== undefined && { is_active: updateData.is_active }),
      ...(updateData.avatar_url !== undefined && { avatar_url: updateData.avatar_url })
    });

    // Create audit log
    await AuditService.createLog({
      userId: updaterId,
      action: 'user.updated',
      entityType: 'user',
      entityId: user.id,
      oldValues,
      newValues: {
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        is_active: user.is_active,
        avatar_url: user.avatar_url
      },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return this.getUserById(user.id);
  }

  /**
   * Delete user (soft delete)
   * @param {String} userId - User ID
   * @param {String} deleterId - ID of user performing delete
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Boolean>}
   */
  static async deleteUser(userId, deleterId, requestInfo = {}) {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Soft delete
    await user.destroy();

    // Create audit log
    await AuditService.createLog({
      userId: deleterId,
      action: 'user.deleted',
      entityType: 'user',
      entityId: user.id,
      oldValues: {
        username: user.username,
        email: user.email,
        full_name: user.full_name
      },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return true;
  }

  /**
   * Activate user
   * @param {String} userId - User ID
   * @param {String} activatorId - ID of user performing activation
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<User>}
   */
  static async activateUser(userId, activatorId, requestInfo = {}) {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    await user.update({ is_active: true });

    await AuditService.createLog({
      userId: activatorId,
      action: 'user.activated',
      entityType: 'user',
      entityId: user.id,
      newValues: { is_active: true },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return this.getUserById(user.id);
  }

  /**
   * Deactivate user
   * @param {String} userId - User ID
   * @param {String} deactivatorId - ID of user performing deactivation
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<User>}
   */
  static async deactivateUser(userId, deactivatorId, requestInfo = {}) {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    await user.update({ is_active: false });

    await AuditService.createLog({
      userId: deactivatorId,
      action: 'user.deactivated',
      entityType: 'user',
      entityId: user.id,
      newValues: { is_active: false },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return this.getUserById(user.id);
  }

  /**
   * Assign role to user
   * @param {String} userId - User ID
   * @param {String} roleId - Role ID
   * @param {String} assignerId - ID of user assigning role
   * @param {Date} expiresAt - Optional expiration date
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Boolean>}
   */
  static async assignRole(userId, roleId, assignerId, expiresAt = null, requestInfo = {}) {
    const user = await User.findByPk(userId);
    const role = await Role.findByPk(roleId);

    if (!user) {
      throw new Error('User not found');
    }

    if (!role) {
      throw new Error('Role not found');
    }

    // Check if role already assigned
    const existing = await UserRole.findOne({
      where: { user_id: userId, role_id: roleId }
    });

    if (existing) {
      throw new Error('Role already assigned to user');
    }

    await UserRole.create({
      user_id: userId,
      role_id: roleId,
      assigned_by: assignerId,
      expires_at: expiresAt
    });

    await AuditService.createLog({
      userId: assignerId,
      action: 'user.role.assigned',
      entityType: 'user',
      entityId: userId,
      newValues: { role_id: roleId, role_name: role.name },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return true;
  }

  /**
   * Remove role from user
   * @param {String} userId - User ID
   * @param {String} roleId - Role ID
   * @param {String} removerId - ID of user removing role
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Boolean>}
   */
  static async removeRole(userId, roleId, removerId, requestInfo = {}) {
    const userRole = await UserRole.findOne({
      where: { user_id: userId, role_id: roleId },
      include: [{ model: Role, as: 'role' }]
    });

    if (!userRole) {
      throw new Error('Role assignment not found');
    }

    const roleName = userRole.role.name;
    await userRole.destroy();

    await AuditService.createLog({
      userId: removerId,
      action: 'user.role.removed',
      entityType: 'user',
      entityId: userId,
      oldValues: { role_id: roleId, role_name: roleName },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return true;
  }

  /**
   * Get user's roles
   * @param {String} userId - User ID
   * @returns {Promise<Array>}
   */
  static async getUserRoles(userId) {
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Role,
          as: 'roles',
          through: { attributes: ['assigned_at', 'expires_at'] }
        }
      ]
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user.roles;
  }

  /**
   * Get user's effective permissions
   * @param {String} userId - User ID
   * @returns {Promise<Array>}
   */
  static async getUserPermissions(userId) {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    const permissions = await user.getPermissions();
    return permissions;
  }
}

module.exports = UserService;
