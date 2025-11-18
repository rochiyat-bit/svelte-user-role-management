const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const { User, Role, Permission } = require('../models');
const ResponseHelper = require('../utils/responseHelper');

/**
 * Middleware to verify JWT token and attach user to request
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ResponseHelper.unauthorized(res, 'Access token is required');
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, jwtConfig.secret);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return ResponseHelper.unauthorized(res, 'Access token has expired');
      }
      return ResponseHelper.unauthorized(res, 'Invalid access token');
    }

    // Get user from database with roles and permissions
    const user = await User.findByPk(decoded.userId, {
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
      return ResponseHelper.unauthorized(res, 'User not found');
    }

    if (!user.is_active) {
      return ResponseHelper.forbidden(res, 'User account is inactive');
    }

    // Attach user to request
    req.user = user;
    req.userId = user.id;

    // Extract permissions
    const permissions = new Set();
    user.roles.forEach(role => {
      role.permissions.forEach(permission => {
        permissions.add(permission.slug);
      });
    });
    req.userPermissions = Array.from(permissions);

    // Extract roles
    req.userRoles = user.roles.map(role => role.slug);

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return ResponseHelper.error(res, 'Authentication failed', 500);
  }
};

/**
 * Optional auth middleware - attaches user if token is present but doesn't fail if missing
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);

    let decoded;
    try {
      decoded = jwt.verify(token, jwtConfig.secret);
    } catch (error) {
      return next();
    }

    const user = await User.findByPk(decoded.userId, {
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

    if (user && user.is_active) {
      req.user = user;
      req.userId = user.id;

      const permissions = new Set();
      user.roles.forEach(role => {
        role.permissions.forEach(permission => {
          permissions.add(permission.slug);
        });
      });
      req.userPermissions = Array.from(permissions);
      req.userRoles = user.roles.map(role => role.slug);
    }

    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    next();
  }
};

module.exports = {
  authMiddleware,
  optionalAuth
};
