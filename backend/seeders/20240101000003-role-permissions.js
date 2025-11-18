'use strict';

const { v4: uuidv4 } = require('crypto').webcrypto || require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date();

    // Get all roles
    const roles = await queryInterface.sequelize.query(
      'SELECT id, slug FROM roles',
      { type: Sequelize.QueryTypes.SELECT }
    );

    // Get all permissions
    const permissions = await queryInterface.sequelize.query(
      'SELECT id, slug FROM permissions',
      { type: Sequelize.QueryTypes.SELECT }
    );

    // Create permission lookup map
    const permissionMap = {};
    permissions.forEach(p => {
      permissionMap[p.slug] = p.id;
    });

    // Create role lookup map
    const roleMap = {};
    roles.forEach(r => {
      roleMap[r.slug] = r.id;
    });

    const rolePermissions = [];

    // Super Admin - ALL permissions
    const superAdminId = roleMap['super_admin'];
    if (superAdminId) {
      permissions.forEach(permission => {
        rolePermissions.push({
          id: uuidv4(),
          role_id: superAdminId,
          permission_id: permission.id,
          created_at: now
        });
      });
    }

    // Admin - All permissions except permissions.* (CRUD permissions)
    const adminId = roleMap['admin'];
    if (adminId) {
      const adminPermissions = permissions.filter(p => !p.slug.startsWith('permissions.'));
      adminPermissions.forEach(permission => {
        rolePermissions.push({
          id: uuidv4(),
          role_id: adminId,
          permission_id: permission.id,
          created_at: now
        });
      });
    }

    // Manager - users.read, users.update, roles.read, dashboard.*, audit.read
    const managerId = roleMap['manager'];
    if (managerId) {
      const managerPermissionSlugs = [
        'users.read',
        'users.update',
        'roles.read',
        'dashboard.view',
        'dashboard.stats',
        'audit.read'
      ];

      managerPermissionSlugs.forEach(slug => {
        if (permissionMap[slug]) {
          rolePermissions.push({
            id: uuidv4(),
            role_id: managerId,
            permission_id: permissionMap[slug],
            created_at: now
          });
        }
      });
    }

    // User - users.read (own only), dashboard.view
    const userId = roleMap['user'];
    if (userId) {
      const userPermissionSlugs = [
        'users.read',
        'dashboard.view'
      ];

      userPermissionSlugs.forEach(slug => {
        if (permissionMap[slug]) {
          rolePermissions.push({
            id: uuidv4(),
            role_id: userId,
            permission_id: permissionMap[slug],
            created_at: now
          });
        }
      });
    }

    await queryInterface.bulkInsert('role_permissions', rolePermissions, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('role_permissions', null, {});
  }
};
