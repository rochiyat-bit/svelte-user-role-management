const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');
const { validators, handleValidationErrors } = require('../utils/validators');

// All routes require authentication
router.use(authMiddleware);

// Get all users - requires users.read permission
router.get('/',
  checkPermission('users.read'),
  validators.pagination,
  handleValidationErrors,
  UserController.getAllUsers
);

// Get user by ID - requires users.read permission
router.get('/:id',
  checkPermission('users.read'),
  validators.uuidParam('id'),
  handleValidationErrors,
  UserController.getUserById
);

// Create user - requires users.create permission
router.post('/',
  checkPermission('users.create'),
  validators.createUser,
  handleValidationErrors,
  UserController.createUser
);

// Update user - requires users.update permission
router.put('/:id',
  checkPermission('users.update'),
  validators.uuidParam('id'),
  validators.updateUser,
  handleValidationErrors,
  UserController.updateUser
);

// Delete user - requires users.delete permission
router.delete('/:id',
  checkPermission('users.delete'),
  validators.uuidParam('id'),
  handleValidationErrors,
  UserController.deleteUser
);

// Activate user - requires users.activate permission
router.put('/:id/activate',
  checkPermission('users.activate'),
  validators.uuidParam('id'),
  handleValidationErrors,
  UserController.activateUser
);

// Deactivate user - requires users.deactivate permission
router.put('/:id/deactivate',
  checkPermission('users.deactivate'),
  validators.uuidParam('id'),
  handleValidationErrors,
  UserController.deactivateUser
);

// Assign role to user - requires users.assign-role permission
router.post('/:id/assign-role',
  checkPermission('users.assign-role'),
  validators.uuidParam('id'),
  validators.assignRole,
  handleValidationErrors,
  UserController.assignRole
);

// Remove role from user - requires users.assign-role permission
router.delete('/:id/remove-role/:roleId',
  checkPermission('users.assign-role'),
  validators.uuidParam('id'),
  validators.uuidParam('roleId'),
  handleValidationErrors,
  UserController.removeRole
);

// Get user's roles - requires users.read permission
router.get('/:id/roles',
  checkPermission('users.read'),
  validators.uuidParam('id'),
  handleValidationErrors,
  UserController.getUserRoles
);

// Get user's permissions - requires users.read permission
router.get('/:id/permissions',
  checkPermission('users.read'),
  validators.uuidParam('id'),
  handleValidationErrors,
  UserController.getUserPermissions
);

module.exports = router;
