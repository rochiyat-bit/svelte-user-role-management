const ResponseHelper = require('../utils/responseHelper');

/**
 * Middleware to check if user has required role(s)
 * @param {String|Array} roles - Single role slug or array of role slugs
 * @returns {Function} Express middleware function
 */
const checkRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ResponseHelper.unauthorized(res, 'Authentication required');
    }

    const requiredRoles = Array.isArray(roles) ? roles : [roles];
    const userRoles = req.userRoles || [];

    // Check if user has any of the required roles
    const hasRole = requiredRoles.some(role => userRoles.includes(role));

    if (!hasRole) {
      return ResponseHelper.forbidden(
        res,
        `Access denied. Required role(s): ${requiredRoles.join(', ')}`
      );
    }

    next();
  };
};

/**
 * Middleware to check if user has ALL required roles
 * @param {Array} roles - Array of role slugs
 * @returns {Function} Express middleware function
 */
const checkAllRoles = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ResponseHelper.unauthorized(res, 'Authentication required');
    }

    const requiredRoles = Array.isArray(roles) ? roles : [roles];
    const userRoles = req.userRoles || [];

    // Check if user has all required roles
    const hasAllRoles = requiredRoles.every(role => userRoles.includes(role));

    if (!hasAllRoles) {
      return ResponseHelper.forbidden(
        res,
        `Access denied. All required roles needed: ${requiredRoles.join(', ')}`
      );
    }

    next();
  };
};

/**
 * Middleware to check if user is Super Admin
 */
const isSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return ResponseHelper.unauthorized(res, 'Authentication required');
  }

  const userRoles = req.userRoles || [];

  if (!userRoles.includes('super_admin')) {
    return ResponseHelper.forbidden(res, 'Super Admin access required');
  }

  next();
};

/**
 * Middleware to check if user is Admin or Super Admin
 */
const isAdmin = (req, res, next) => {
  if (!req.user) {
    return ResponseHelper.unauthorized(res, 'Authentication required');
  }

  const userRoles = req.userRoles || [];

  if (!userRoles.includes('super_admin') && !userRoles.includes('admin')) {
    return ResponseHelper.forbidden(res, 'Admin access required');
  }

  next();
};

module.exports = {
  checkRole,
  checkAllRoles,
  isSuperAdmin,
  isAdmin
};
