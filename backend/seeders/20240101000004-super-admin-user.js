'use strict';

const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('crypto').webcrypto || require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date();
    const userId = uuidv4();

    // Hash the password
    const hashedPassword = await bcrypt.hash('SuperAdmin123!', 12);

    // Create super admin user
    await queryInterface.bulkInsert('users', [
      {
        id: userId,
        username: 'superadmin',
        email: 'superadmin@example.com',
        password: hashedPassword,
        full_name: 'Super Administrator',
        is_active: true,
        created_at: now,
        updated_at: now
      }
    ], {});

    // Get super_admin role
    const roles = await queryInterface.sequelize.query(
      "SELECT id FROM roles WHERE slug = 'super_admin'",
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (roles.length > 0) {
      const superAdminRoleId = roles[0].id;

      // Assign super_admin role to user
      await queryInterface.bulkInsert('user_roles', [
        {
          id: uuidv4(),
          user_id: userId,
          role_id: superAdminRoleId,
          assigned_by: null, // Self-assigned or system
          assigned_at: now
        }
      ], {});
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Delete user_roles first (foreign key constraint)
    await queryInterface.sequelize.query(
      "DELETE FROM user_roles WHERE user_id IN (SELECT id FROM users WHERE username = 'superadmin')"
    );

    // Delete the super admin user
    await queryInterface.bulkDelete('users', {
      username: 'superadmin'
    }, {});
  }
};
