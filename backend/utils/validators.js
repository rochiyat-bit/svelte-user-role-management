const { body, param, query, validationResult } = require('express-validator');

/**
 * Validation rules for various endpoints
 */

const validators = {
  // Auth validators
  register: [
    body('username')
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Username must be between 3 and 50 characters')
      .matches(/^[a-zA-Z0-9_-]+$/)
      .withMessage('Username can only contain letters, numbers, underscores, and hyphens'),
    body('email')
      .trim()
      .isEmail()
      .withMessage('Must be a valid email address')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    body('full_name')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Full name cannot exceed 100 characters')
  ],

  login: [
    body('username')
      .trim()
      .notEmpty()
      .withMessage('Username or email is required'),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],

  changePassword: [
    body('current_password')
      .notEmpty()
      .withMessage('Current password is required'),
    body('new_password')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character')
  ],

  // User validators
  createUser: [
    body('username')
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Username must be between 3 and 50 characters')
      .matches(/^[a-zA-Z0-9_-]+$/)
      .withMessage('Username can only contain letters, numbers, underscores, and hyphens'),
    body('email')
      .trim()
      .isEmail()
      .withMessage('Must be a valid email address')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long'),
    body('full_name')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Full name cannot exceed 100 characters'),
    body('is_active')
      .optional()
      .isBoolean()
      .withMessage('is_active must be a boolean value')
  ],

  updateUser: [
    body('username')
      .optional()
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Username must be between 3 and 50 characters')
      .matches(/^[a-zA-Z0-9_-]+$/)
      .withMessage('Username can only contain letters, numbers, underscores, and hyphens'),
    body('email')
      .optional()
      .trim()
      .isEmail()
      .withMessage('Must be a valid email address')
      .normalizeEmail(),
    body('full_name')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Full name cannot exceed 100 characters'),
    body('is_active')
      .optional()
      .isBoolean()
      .withMessage('is_active must be a boolean value'),
    body('avatar_url')
      .optional()
      .trim()
      .isURL()
      .withMessage('Avatar URL must be a valid URL')
  ],

  assignRole: [
    body('role_id')
      .notEmpty()
      .withMessage('Role ID is required')
      .isUUID()
      .withMessage('Role ID must be a valid UUID'),
    body('expires_at')
      .optional()
      .isISO8601()
      .withMessage('Expiration date must be a valid ISO 8601 date')
  ],

  // Role validators
  createRole: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Role name is required')
      .isLength({ max: 50 })
      .withMessage('Role name cannot exceed 50 characters'),
    body('slug')
      .trim()
      .notEmpty()
      .withMessage('Role slug is required')
      .isLength({ max: 50 })
      .withMessage('Role slug cannot exceed 50 characters')
      .matches(/^[a-z0-9_-]+$/)
      .withMessage('Role slug can only contain lowercase letters, numbers, underscores, and hyphens'),
    body('description')
      .optional()
      .trim()
  ],

  updateRole: [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Role name cannot be empty')
      .isLength({ max: 50 })
      .withMessage('Role name cannot exceed 50 characters'),
    body('slug')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Role slug cannot be empty')
      .isLength({ max: 50 })
      .withMessage('Role slug cannot exceed 50 characters')
      .matches(/^[a-z0-9_-]+$/)
      .withMessage('Role slug can only contain lowercase letters, numbers, underscores, and hyphens'),
    body('description')
      .optional()
      .trim()
  ],

  assignPermission: [
    body('permission_id')
      .notEmpty()
      .withMessage('Permission ID is required')
      .isUUID()
      .withMessage('Permission ID must be a valid UUID')
  ],

  // Permission validators
  createPermission: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Permission name is required')
      .isLength({ max: 100 })
      .withMessage('Permission name cannot exceed 100 characters'),
    body('slug')
      .trim()
      .notEmpty()
      .withMessage('Permission slug is required')
      .isLength({ max: 100 })
      .withMessage('Permission slug cannot exceed 100 characters')
      .matches(/^[a-z0-9._-]+$/)
      .withMessage('Permission slug can only contain lowercase letters, numbers, dots, underscores, and hyphens'),
    body('module')
      .trim()
      .notEmpty()
      .withMessage('Module is required')
      .isLength({ max: 50 })
      .withMessage('Module cannot exceed 50 characters'),
    body('description')
      .optional()
      .trim()
  ],

  updatePermission: [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Permission name cannot be empty')
      .isLength({ max: 100 })
      .withMessage('Permission name cannot exceed 100 characters'),
    body('slug')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Permission slug cannot be empty')
      .isLength({ max: 100 })
      .withMessage('Permission slug cannot exceed 100 characters')
      .matches(/^[a-z0-9._-]+$/)
      .withMessage('Permission slug can only contain lowercase letters, numbers, dots, underscores, and hyphens'),
    body('module')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Module cannot be empty')
      .isLength({ max: 50 })
      .withMessage('Module cannot exceed 50 characters'),
    body('description')
      .optional()
      .trim()
  ],

  // UUID param validator
  uuidParam: (paramName = 'id') => [
    param(paramName)
      .isUUID()
      .withMessage(`${paramName} must be a valid UUID`)
  ],

  // Pagination validators
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer')
      .toInt(),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
      .toInt()
  ]
};

/**
 * Middleware to handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg
    }));

    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors
    });
  }

  next();
};

module.exports = {
  validators,
  handleValidationErrors
};
