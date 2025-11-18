const { AuditLog, User } = require('../models');
const { Op } = require('sequelize');

class AuditService {
  /**
   * Create audit log entry
   * @param {Object} data - Audit log data
   * @returns {Promise<AuditLog>}
   */
  static async createLog(data) {
    try {
      const {
        userId,
        action,
        entityType,
        entityId,
        oldValues,
        newValues,
        ipAddress,
        userAgent
      } = data;

      const auditLog = await AuditLog.create({
        user_id: userId,
        action,
        entity_type: entityType,
        entity_id: entityId,
        old_values: oldValues || null,
        new_values: newValues || null,
        ip_address: ipAddress,
        user_agent: userAgent
      });

      return auditLog;
    } catch (error) {
      console.error('Error creating audit log:', error);
      // Don't throw error for audit logging failures
      return null;
    }
  }

  /**
   * Get audit logs with filters and pagination
   * @param {Object} filters - Filter options
   * @param {Number} page - Page number
   * @param {Number} limit - Items per page
   * @returns {Promise<Object>}
   */
  static async getLogs(filters = {}, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const where = {};

    // Apply filters
    if (filters.userId) {
      where.user_id = filters.userId;
    }

    if (filters.action) {
      where.action = filters.action;
    }

    if (filters.entityType) {
      where.entity_type = filters.entityType;
    }

    if (filters.entityId) {
      where.entity_id = filters.entityId;
    }

    if (filters.startDate || filters.endDate) {
      where.created_at = {};
      if (filters.startDate) {
        where.created_at[Op.gte] = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.created_at[Op.lte] = new Date(filters.endDate);
      }
    }

    const { rows: logs, count: total } = await AuditLog.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'full_name']
        }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  /**
   * Get audit log by ID
   * @param {String} id - Audit log ID
   * @returns {Promise<AuditLog>}
   */
  static async getLogById(id) {
    const log = await AuditLog.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'full_name']
        }
      ]
    });

    return log;
  }

  /**
   * Get audit logs for a specific entity
   * @param {String} entityType - Entity type
   * @param {String} entityId - Entity ID
   * @returns {Promise<Array>}
   */
  static async getEntityLogs(entityType, entityId) {
    const logs = await AuditLog.findAll({
      where: {
        entity_type: entityType,
        entity_id: entityId
      },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'full_name']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    return logs;
  }

  /**
   * Get user activity logs
   * @param {String} userId - User ID
   * @param {Number} limit - Number of logs to retrieve
   * @returns {Promise<Array>}
   */
  static async getUserActivity(userId, limit = 50) {
    const logs = await AuditLog.findAll({
      where: {
        user_id: userId
      },
      order: [['created_at', 'DESC']],
      limit
    });

    return logs;
  }

  /**
   * Get recent activity across the system
   * @param {Number} limit - Number of logs to retrieve
   * @returns {Promise<Array>}
   */
  static async getRecentActivity(limit = 20) {
    const logs = await AuditLog.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'full_name']
        }
      ],
      order: [['created_at', 'DESC']],
      limit
    });

    return logs;
  }
}

module.exports = AuditService;
