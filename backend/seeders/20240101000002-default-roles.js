'use strict';

const { v4: uuidv4 } = require('crypto').webcrypto || require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date();

    const roles = [
      {
        id: uuidv4(),
        name: 'Super Admin',
        slug: 'super_admin',
        description: 'Super administrator with full system access and all permissions',
        is_system_role: true,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Admin',
        slug: 'admin',
        description: 'Administrator with access to most features except permission management',
        is_system_role: true,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Manager',
        slug: 'manager',
        description: 'Manager with limited administrative capabilities',
        is_system_role: true,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'User',
        slug: 'user',
        description: 'Regular user with basic access',
        is_system_role: true,
        created_at: now,
        updated_at: now
      }
    ];

    await queryInterface.bulkInsert('roles', roles, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('roles', null, {});
  }
};
