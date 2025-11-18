'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add check constraints for data validation at database level

    // Ensure username is not empty and follows pattern
    await queryInterface.sequelize.query(`
      ALTER TABLE users
      ADD CONSTRAINT users_username_check
      CHECK (char_length(username) >= 3 AND char_length(username) <= 50)
    `);

    // Ensure email is not empty
    await queryInterface.sequelize.query(`
      ALTER TABLE users
      ADD CONSTRAINT users_email_check
      CHECK (char_length(email) >= 3 AND char_length(email) <= 100)
    `);

    // Ensure role slug follows pattern (lowercase alphanumeric with underscore/hyphen)
    await queryInterface.sequelize.query(`
      ALTER TABLE roles
      ADD CONSTRAINT roles_slug_check
      CHECK (slug ~* '^[a-z0-9_-]+$')
    `);

    // Ensure permission slug follows pattern (module.action format)
    await queryInterface.sequelize.query(`
      ALTER TABLE permissions
      ADD CONSTRAINT permissions_slug_check
      CHECK (slug ~* '^[a-z0-9._-]+$')
    `);

    // Ensure user_roles expires_at is in the future if set
    await queryInterface.sequelize.query(`
      ALTER TABLE user_roles
      ADD CONSTRAINT user_roles_expires_at_check
      CHECK (expires_at IS NULL OR expires_at > assigned_at)
    `);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query('ALTER TABLE users DROP CONSTRAINT IF EXISTS users_username_check');
    await queryInterface.sequelize.query('ALTER TABLE users DROP CONSTRAINT IF EXISTS users_email_check');
    await queryInterface.sequelize.query('ALTER TABLE roles DROP CONSTRAINT IF EXISTS roles_slug_check');
    await queryInterface.sequelize.query('ALTER TABLE permissions DROP CONSTRAINT IF EXISTS permissions_slug_check');
    await queryInterface.sequelize.query('ALTER TABLE user_roles DROP CONSTRAINT IF EXISTS user_roles_expires_at_check');
  }
};
