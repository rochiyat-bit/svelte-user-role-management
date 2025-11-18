const RoleService = require('../services/roleService');
const ResponseHelper = require('../utils/responseHelper');

class RoleController {
  static async getAllRoles(req, res, next) {
    try {
      const includePermissions = req.query.include_permissions !== 'false';
      const roles = await RoleService.getAllRoles(includePermissions);
      return ResponseHelper.success(res, { roles }, 'Roles retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getRoleById(req, res, next) {
    try {
      const role = await RoleService.getRoleById(req.params.id);
      return ResponseHelper.success(res, { role }, 'Role retrieved successfully');
    } catch (error) {
      if (error.message === 'Role not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  static async createRole(req, res, next) {
    try {
      const requestInfo = { ip: req.ip, userAgent: req.get('user-agent') };
      const role = await RoleService.createRole(req.body, req.userId, requestInfo);
      return ResponseHelper.created(res, { role }, 'Role created successfully');
    } catch (error) {
      if (error.message.includes('already exists')) {
        return ResponseHelper.conflict(res, error.message);
      }
      next(error);
    }
  }

  static async updateRole(req, res, next) {
    try {
      const requestInfo = { ip: req.ip, userAgent: req.get('user-agent') };
      const role = await RoleService.updateRole(req.params.id, req.body, req.userId, requestInfo);
      return ResponseHelper.success(res, { role }, 'Role updated successfully');
    } catch (error) {
      if (error.message === 'Role not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      if (error.message.includes('system role') || error.message.includes('already exists')) {
        return ResponseHelper.badRequest(res, error.message);
      }
      next(error);
    }
  }

  static async deleteRole(req, res, next) {
    try {
      const requestInfo = { ip: req.ip, userAgent: req.get('user-agent') };
      await RoleService.deleteRole(req.params.id, req.userId, requestInfo);
      return ResponseHelper.success(res, null, 'Role deleted successfully');
    } catch (error) {
      if (error.message === 'Role not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      if (error.message.includes('Cannot delete')) {
        return ResponseHelper.badRequest(res, error.message);
      }
      next(error);
    }
  }

  static async assignPermission(req, res, next) {
    try {
      const { permission_id } = req.body;
      const requestInfo = { ip: req.ip, userAgent: req.get('user-agent') };
      await RoleService.assignPermission(req.params.id, permission_id, req.userId, requestInfo);
      return ResponseHelper.success(res, null, 'Permission assigned successfully');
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

  static async removePermission(req, res, next) {
    try {
      const requestInfo = { ip: req.ip, userAgent: req.get('user-agent') };
      await RoleService.removePermission(req.params.id, req.params.permissionId, req.userId, requestInfo);
      return ResponseHelper.success(res, null, 'Permission removed successfully');
    } catch (error) {
      if (error.message.includes('not found')) {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  static async getRolePermissions(req, res, next) {
    try {
      const permissions = await RoleService.getRolePermissions(req.params.id);
      return ResponseHelper.success(res, { permissions }, 'Role permissions retrieved successfully');
    } catch (error) {
      if (error.message === 'Role not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  static async getRoleUsers(req, res, next) {
    try {
      const users = await RoleService.getRoleUsers(req.params.id);
      return ResponseHelper.success(res, { users }, 'Role users retrieved successfully');
    } catch (error) {
      if (error.message === 'Role not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }
}

module.exports = RoleController;
