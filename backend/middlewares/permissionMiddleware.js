const ResponseHelper = require('../utils/responseHelper');

/**
 * Middleware to check if user has required permission(s)
 * @param {String|Array} permissions - Single permission slug or array of permission slugs
 * @param {Boolean} requireAll - If true, user must have all permissions; if false, any permission
 * @returns {Function} Express middleware function
 */
const checkPermission = (permissions, requireAll = false) => {
  return (req, res, next) => {
    if (!req.user) {
      return ResponseHelper.unauthorized(res, 'Authentication required');
    }

    const requiredPermissions = Array.isArray(permissions) ? permissions : [permissions];
    const userPermissions = req.userPermissions || [];

    // Super admin has all permissions
    if (req.userRoles && req.userRoles.includes('super_admin')) {
      return next();
    }

    let hasPermission;
    if (requireAll) {
      // User must have all required permissions
      hasPermission = requiredPermissions.every(perm => userPermissions.includes(perm));
    } else {
      // User needs at least one of the required permissions
      hasPermission = requiredPermissions.some(perm => userPermissions.includes(perm));
    }

    if (!hasPermission) {
      const message = requireAll
        ? `Access denied. All required permissions needed: ${requiredPermissions.join(', ')}`
        : `Access denied. Required permission(s): ${requiredPermissions.join(', ')}`;

      return ResponseHelper.forbidden(res, message);
    }

    next();
  };
};

/**
 * Middleware to check if user has ANY of the required permissions
 * @param {Array} permissions - Array of permission slugs
 * @returns {Function} Express middleware function
 */
const hasAnyPermission = (permissions) => {
  return checkPermission(permissions, false);
};

/**
 * Middleware to check if user has ALL required permissions
 * @param {Array} permissions - Array of permission slugs
 * @returns {Function} Express middleware function
 */
const hasAllPermissions = (permissions) => {
  return checkPermission(permissions, true);
};

/**
 * Middleware to check if user can access their own resource or has admin permissions
 * Use this for endpoints where users can access their own data or admins can access any
 * @param {String} userIdParam - Name of the route param containing user ID (default: 'id')
 * @returns {Function} Express middleware function
 */
const canAccessOwnOrAdmin = (userIdParam = 'id') => {
  return (req, res, next) => {
    if (!req.user) {
      return ResponseHelper.unauthorized(res, 'Authentication required');
    }

    const targetUserId = req.params[userIdParam];
    const currentUserId = req.userId;

    // Allow if accessing own resource
    if (targetUserId === currentUserId) {
      return next();
    }

    // Allow if super admin or admin
    const userRoles = req.userRoles || [];
    if (userRoles.includes('super_admin') || userRoles.includes('admin')) {
      return next();
    }

    return ResponseHelper.forbidden(res, 'Access denied');
  };
};

module.exports = {
  checkPermission,
  hasAnyPermission,
  hasAllPermissions,
  canAccessOwnOrAdmin
};
