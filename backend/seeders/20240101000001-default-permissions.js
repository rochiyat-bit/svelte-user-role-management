'use strict';

const { v4: uuidv4 } = require('crypto').webcrypto || require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date();

    const permissions = [
      // Users Module
      {
        id: uuidv4(),
        name: 'Create User',
        slug: 'users.create',
        module: 'users',
        description: 'Permission to create new users',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Read Users',
        slug: 'users.read',
        module: 'users',
        description: 'Permission to view users',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Update User',
        slug: 'users.update',
        module: 'users',
        description: 'Permission to update user information',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Delete User',
        slug: 'users.delete',
        module: 'users',
        description: 'Permission to delete users',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Activate User',
        slug: 'users.activate',
        module: 'users',
        description: 'Permission to activate user accounts',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Deactivate User',
        slug: 'users.deactivate',
        module: 'users',
        description: 'Permission to deactivate user accounts',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Assign Role to User',
        slug: 'users.assign-role',
        module: 'users',
        description: 'Permission to assign roles to users',
        created_at: now,
        updated_at: now
      },

      // Roles Module
      {
        id: uuidv4(),
        name: 'Create Role',
        slug: 'roles.create',
        module: 'roles',
        description: 'Permission to create new roles',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Read Roles',
        slug: 'roles.read',
        module: 'roles',
        description: 'Permission to view roles',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Update Role',
        slug: 'roles.update',
        module: 'roles',
        description: 'Permission to update role information',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Delete Role',
        slug: 'roles.delete',
        module: 'roles',
        description: 'Permission to delete roles',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Assign Permission to Role',
        slug: 'roles.assign-permission',
        module: 'roles',
        description: 'Permission to assign permissions to roles',
        created_at: now,
        updated_at: now
      },

      // Permissions Module
      {
        id: uuidv4(),
        name: 'Create Permission',
        slug: 'permissions.create',
        module: 'permissions',
        description: 'Permission to create new permissions',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Read Permissions',
        slug: 'permissions.read',
        module: 'permissions',
        description: 'Permission to view permissions',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Update Permission',
        slug: 'permissions.update',
        module: 'permissions',
        description: 'Permission to update permission information',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Delete Permission',
        slug: 'permissions.delete',
        module: 'permissions',
        description: 'Permission to delete permissions',
        created_at: now,
        updated_at: now
      },

      // Audit Module
      {
        id: uuidv4(),
        name: 'Read Audit Logs',
        slug: 'audit.read',
        module: 'audit',
        description: 'Permission to view audit logs',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Export Audit Logs',
        slug: 'audit.export',
        module: 'audit',
        description: 'Permission to export audit logs',
        created_at: now,
        updated_at: now
      },

      // Dashboard Module
      {
        id: uuidv4(),
        name: 'View Dashboard',
        slug: 'dashboard.view',
        module: 'dashboard',
        description: 'Permission to view dashboard',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'View Dashboard Statistics',
        slug: 'dashboard.stats',
        module: 'dashboard',
        description: 'Permission to view dashboard statistics',
        created_at: now,
        updated_at: now
      }
    ];

    await queryInterface.bulkInsert('permissions', permissions, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('permissions', null, {});
  }
};
