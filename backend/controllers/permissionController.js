const PermissionService = require('../services/permissionService');
const ResponseHelper = require('../utils/responseHelper');

class PermissionController {
  static async getAllPermissions(req, res, next) {
    try {
      const groupByModule = req.query.group_by_module === 'true';
      const permissions = await PermissionService.getAllPermissions(groupByModule);
      return ResponseHelper.success(res, { permissions }, 'Permissions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getPermissionById(req, res, next) {
    try {
      const permission = await PermissionService.getPermissionById(req.params.id);
      return ResponseHelper.success(res, { permission }, 'Permission retrieved successfully');
    } catch (error) {
      if (error.message === 'Permission not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      next(error);
    }
  }

  static async createPermission(req, res, next) {
    try {
      const requestInfo = { ip: req.ip, userAgent: req.get('user-agent') };
      const permission = await PermissionService.createPermission(req.body, req.userId, requestInfo);
      return ResponseHelper.created(res, { permission }, 'Permission created successfully');
    } catch (error) {
      if (error.message.includes('already exists')) {
        return ResponseHelper.conflict(res, error.message);
      }
      next(error);
    }
  }

  static async updatePermission(req, res, next) {
    try {
      const requestInfo = { ip: req.ip, userAgent: req.get('user-agent') };
      const permission = await PermissionService.updatePermission(req.params.id, req.body, req.userId, requestInfo);
      return ResponseHelper.success(res, { permission }, 'Permission updated successfully');
    } catch (error) {
      if (error.message === 'Permission not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      if (error.message.includes('already exists')) {
        return ResponseHelper.conflict(res, error.message);
      }
      next(error);
    }
  }

  static async deletePermission(req, res, next) {
    try {
      const requestInfo = { ip: req.ip, userAgent: req.get('user-agent') };
      await PermissionService.deletePermission(req.params.id, req.userId, requestInfo);
      return ResponseHelper.success(res, null, 'Permission deleted successfully');
    } catch (error) {
      if (error.message === 'Permission not found') {
        return ResponseHelper.notFound(res, error.message);
      }
      if (error.message.includes('Cannot delete')) {
        return ResponseHelper.badRequest(res, error.message);
      }
      next(error);
    }
  }
}

module.exports = PermissionController;
