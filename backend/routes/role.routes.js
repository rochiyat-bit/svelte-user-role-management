const express = require('express');
const router = express.Router();
const RoleController = require('../controllers/roleController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');
const { validators, handleValidationErrors } = require('../utils/validators');

// All routes require authentication
router.use(authMiddleware);

// Get all roles - requires roles.read permission
router.get('/',
  checkPermission('roles.read'),
  RoleController.getAllRoles
);

// Get role by ID - requires roles.read permission
router.get('/:id',
  checkPermission('roles.read'),
  validators.uuidParam('id'),
  handleValidationErrors,
  RoleController.getRoleById
);

// Create role - requires roles.create permission
router.post('/',
  checkPermission('roles.create'),
  validators.createRole,
  handleValidationErrors,
  RoleController.createRole
);

// Update role - requires roles.update permission
router.put('/:id',
  checkPermission('roles.update'),
  validators.uuidParam('id'),
  validators.updateRole,
  handleValidationErrors,
  RoleController.updateRole
);

// Delete role - requires roles.delete permission
router.delete('/:id',
  checkPermission('roles.delete'),
  validators.uuidParam('id'),
  handleValidationErrors,
  RoleController.deleteRole
);

// Assign permission to role - requires roles.assign-permission permission
router.post('/:id/assign-permission',
  checkPermission('roles.assign-permission'),
  validators.uuidParam('id'),
  validators.assignPermission,
  handleValidationErrors,
  RoleController.assignPermission
);

// Remove permission from role - requires roles.assign-permission permission
router.delete('/:id/remove-permission/:permissionId',
  checkPermission('roles.assign-permission'),
  validators.uuidParam('id'),
  validators.uuidParam('permissionId'),
  handleValidationErrors,
  RoleController.removePermission
);

// Get role's permissions - requires roles.read permission
router.get('/:id/permissions',
  checkPermission('roles.read'),
  validators.uuidParam('id'),
  handleValidationErrors,
  RoleController.getRolePermissions
);

// Get users with this role - requires roles.read permission
router.get('/:id/users',
  checkPermission('roles.read'),
  validators.uuidParam('id'),
  handleValidationErrors,
  RoleController.getRoleUsers
);

module.exports = router;
