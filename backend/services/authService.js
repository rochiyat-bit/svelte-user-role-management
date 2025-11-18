const jwt = require('jsonwebtoken');
const { User, Role, Permission } = require('../models');
const jwtConfig = require('../config/jwt');
const AuditService = require('./auditService');

class AuthService {
  /**
   * Generate JWT access token
   * @param {Object} user - User object
   * @returns {String} JWT token
   */
  static generateAccessToken(user) {
    const payload = {
      userId: user.id,
      username: user.username,
      email: user.email
    };

    return jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
      issuer: jwtConfig.options.issuer,
      audience: jwtConfig.options.audience
    });
  }

  /**
   * Generate JWT refresh token
   * @param {Object} user - User object
   * @returns {String} Refresh token
   */
  static generateRefreshToken(user) {
    const payload = {
      userId: user.id,
      type: 'refresh'
    };

    return jwt.sign(payload, jwtConfig.refreshSecret, {
      expiresIn: jwtConfig.refreshExpiresIn,
      issuer: jwtConfig.options.issuer,
      audience: jwtConfig.options.audience
    });
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Object>} Created user and tokens
   */
  static async register(userData, requestInfo = {}) {
    const { username, email, password, full_name } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({
      where: {
        [require('sequelize').Op.or]: [
          { username },
          { email }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.username === username) {
        throw new Error('Username already exists');
      }
      if (existingUser.email === email) {
        throw new Error('Email already exists');
      }
    }

    // Create user
    const user = await User.create({
      username,
      email,
      password, // Will be hashed by model hook
      full_name,
      is_active: true
    });

    // Assign default 'user' role
    const userRole = await Role.findOne({ where: { slug: 'user' } });
    if (userRole) {
      await user.addRole(userRole);
    }

    // Create audit log
    await AuditService.createLog({
      userId: user.id,
      action: 'user.registered',
      entityType: 'user',
      entityId: user.id,
      newValues: {
        username: user.username,
        email: user.email,
        full_name: user.full_name
      },
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Get user with roles for response
    const userWithRoles = await User.findByPk(user.id, {
      include: [
        {
          model: Role,
          as: 'roles',
          through: { attributes: [] }
        }
      ]
    });

    return {
      user: userWithRoles,
      accessToken,
      refreshToken
    };
  }

  /**
   * Login user
   * @param {String} usernameOrEmail - Username or email
   * @param {String} password - Password
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Object>} User and tokens
   */
  static async login(usernameOrEmail, password, requestInfo = {}) {
    // Find user by username or email
    const user = await User.findOne({
      where: {
        [require('sequelize').Op.or]: [
          { username: usernameOrEmail },
          { email: usernameOrEmail }
        ]
      },
      include: [
        {
          model: Role,
          as: 'roles',
          through: { attributes: [] },
          include: [
            {
              model: Permission,
              as: 'permissions',
              through: { attributes: [] }
            }
          ]
        }
      ]
    });

    if (!user) {
      throw new Error('Invalid username or password');
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      // Log failed login attempt
      await AuditService.createLog({
        userId: user.id,
        action: 'user.login.failed',
        entityType: 'user',
        entityId: user.id,
        ipAddress: requestInfo.ip,
        userAgent: requestInfo.userAgent
      });

      throw new Error('Invalid username or password');
    }

    // Check if user is active
    if (!user.is_active) {
      throw new Error('User account is inactive');
    }

    // Update last login
    await user.update({ last_login: new Date() });

    // Create audit log for successful login
    await AuditService.createLog({
      userId: user.id,
      action: 'user.login',
      entityType: 'user',
      entityId: user.id,
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      user,
      accessToken,
      refreshToken
    };
  }

  /**
   * Refresh access token
   * @param {String} refreshToken - Refresh token
   * @returns {Promise<Object>} New access token and refresh token
   */
  static async refreshToken(refreshToken) {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, jwtConfig.refreshSecret);

      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }

      // Get user
      const user = await User.findByPk(decoded.userId);

      if (!user) {
        throw new Error('User not found');
      }

      if (!user.is_active) {
        throw new Error('User account is inactive');
      }

      // Generate new tokens
      const newAccessToken = this.generateAccessToken(user);
      const newRefreshToken = this.generateRefreshToken(user);

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      };
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Refresh token has expired');
      }
      if (error.name === 'JsonWebTokenError') {
        throw new Error('Invalid refresh token');
      }
      throw error;
    }
  }

  /**
   * Change user password
   * @param {String} userId - User ID
   * @param {String} currentPassword - Current password
   * @param {String} newPassword - New password
   * @param {Object} requestInfo - Request info for audit log
   * @returns {Promise<Boolean>}
   */
  static async changePassword(userId, currentPassword, newPassword, requestInfo = {}) {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Update password
    await user.update({ password: newPassword }); // Will be hashed by model hook

    // Create audit log
    await AuditService.createLog({
      userId: user.id,
      action: 'user.password.changed',
      entityType: 'user',
      entityId: user.id,
      ipAddress: requestInfo.ip,
      userAgent: requestInfo.userAgent
    });

    return true;
  }

  /**
   * Get current user profile with roles and permissions
   * @param {String} userId - User ID
   * @returns {Promise<Object>} User profile
   */
  static async getProfile(userId) {
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Role,
          as: 'roles',
          through: { attributes: [] },
          include: [
            {
              model: Permission,
              as: 'permissions',
              through: { attributes: [] }
            }
          ]
        }
      ]
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }
}

module.exports = AuthService;
