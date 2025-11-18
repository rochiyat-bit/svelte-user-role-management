const AuditService = require('../services/auditService');
const ResponseHelper = require('../utils/responseHelper');

class AuditController {
  /**
   * Get audit logs with filters and pagination
   */
  static async getLogs(req, res, next) {
    try {
      const filters = {
        userId: req.query.user_id,
        action: req.query.action,
        entityType: req.query.entity_type,
        entityId: req.query.entity_id,
        startDate: req.query.start_date,
        endDate: req.query.end_date
      };

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;

      const result = await AuditService.getLogs(filters, page, limit);

      return ResponseHelper.paginated(
        res,
        result.logs,
        result.page,
        result.limit,
        result.total,
        'Audit logs retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get audit log by ID
   */
  static async getLogById(req, res, next) {
    try {
      const log = await AuditService.getLogById(req.params.id);

      if (!log) {
        return ResponseHelper.notFound(res, 'Audit log not found');
      }

      return ResponseHelper.success(res, { log }, 'Audit log retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get recent activity
   */
  static async getRecentActivity(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 20;
      const logs = await AuditService.getRecentActivity(limit);

      return ResponseHelper.success(res, { logs }, 'Recent activity retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuditController;
