'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Additional composite indexes for performance optimization

    // Users table - composite index for deleted_at (soft delete queries)
    await queryInterface.addIndex('users', ['deleted_at'], {
      name: 'users_deleted_at_idx'
    });

    // Audit logs - compound index for filtering by date range and entity
    await queryInterface.addIndex('audit_logs', ['created_at', 'entity_type'], {
      name: 'audit_logs_created_at_entity_type_idx'
    });

    // Audit logs - index for user actions over time
    await queryInterface.addIndex('audit_logs', ['user_id', 'created_at'], {
      name: 'audit_logs_user_id_created_at_idx'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('users', 'users_deleted_at_idx');
    await queryInterface.removeIndex('audit_logs', 'audit_logs_created_at_entity_type_idx');
    await queryInterface.removeIndex('audit_logs', 'audit_logs_user_id_created_at_idx');
  }
};
