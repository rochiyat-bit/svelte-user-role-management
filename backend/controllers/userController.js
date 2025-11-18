const UserService = require('../services/userService');
const ResponseHelper = require('../utils/responseHelper');

class UserController {
  /**
   * Get all users with pagination and filters
   */
  static async getAllUsers(req, res, next) {
    try {
      const options = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 10,
        search: req.query.search || '',
        role: req.query.role || '',
        status: req.query.status || '',
        sortBy: req.query.sort_by || 'created_at',
        order: req.query.order || 'DESC'
      };

      const result = await UserService.getAllUsers(options);

      return ResponseHelper.paginated(
        res,
        result.users,
        result.page,
        result.limit,
        result.total,
        'Users retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(req, res, next) {
    try {
      const user = await UserService.getUserById(req.params.id);

      return ResponseHelper.success(res, { user }, 'User retrieved successfully');
    } catch (error) {
      if (error.message === 'User not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Create new user
   */
  static async createUser(req, res, next) {
    try {
      const userData = req.body;
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      const user = await UserService.createUser(userData, req.userId, requestInfo);

      return ResponseHelper.created(res, { user }, 'User created successfully');
    } catch (error) {
      if (error.message.includes('already exists')) {
        return ResponseHelper.conflict(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Update user
   */
  static async updateUser(req, res, next) {
    try {
      const updateData = req.body;
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      const user = await UserService.updateUser(
        req.params.id,
        updateData,
        req.userId,
        requestInfo
      );

      return ResponseHelper.success(res, { user }, 'User updated successfully');
    } catch (error) {
      if (error.message === 'User not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      if (error.message.includes('already exists')) {
        return ResponseHelper.conflict(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Delete user (soft delete)
   */
  static async deleteUser(req, res, next) {
    try {
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      await UserService.deleteUser(req.params.id, req.userId, requestInfo);

      return ResponseHelper.success(res, null, 'User deleted successfully');
    } catch (error) {
      if (error.message === 'User not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Activate user
   */
  static async activateUser(req, res, next) {
    try {
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      const user = await UserService.activateUser(req.params.id, req.userId, requestInfo);

      return ResponseHelper.success(res, { user }, 'User activated successfully');
    } catch (error) {
      if (error.message === 'User not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Deactivate user
   */
  static async deactivateUser(req, res, next) {
    try {
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      const user = await UserService.deactivateUser(req.params.id, req.userId, requestInfo);

      return ResponseHelper.success(res, { user }, 'User deactivated successfully');
    } catch (error) {
      if (error.message === 'User not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Assign role to user
   */
  static async assignRole(req, res, next) {
    try {
      const { role_id, expires_at } = req.body;
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      await UserService.assignRole(
        req.params.id,
        role_id,
        req.userId,
        expires_at,
        requestInfo
      );

      return ResponseHelper.success(res, null, 'Role assigned successfully');
    } catch (error) {
      if (error.message.includes('not found')) {
        return ResponseHelper.notFound(res, error.message);
      }
      if (error.message.includes('already assigned')) {
        return ResponseHelper.conflict(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Remove role from user
   */
  static async removeRole(req, res, next) {
    try {
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      await UserService.removeRole(
        req.params.id,
        req.params.roleId,
        req.userId,
        requestInfo
      );

      return ResponseHelper.success(res, null, 'Role removed successfully');
    } catch (error) {
      if (error.message.includes('not found')) {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Get user's roles
   */
  static async getUserRoles(req, res, next) {
    try {
      const roles = await UserService.getUserRoles(req.params.id);

      return ResponseHelper.success(res, { roles }, 'User roles retrieved successfully');
    } catch (error) {
      if (error.message === 'User not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Get user's effective permissions
   */
  static async getUserPermissions(req, res, next) {
    try {
      const permissions = await UserService.getUserPermissions(req.params.id);

      return ResponseHelper.success(res, { permissions }, 'User permissions retrieved successfully');
    } catch (error) {
      if (error.message === 'User not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }
}

module.exports = UserController;
