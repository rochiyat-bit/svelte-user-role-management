const express = require('express');
const router = express.Router();
const PermissionController = require('../controllers/permissionController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');
const { validators, handleValidationErrors } = require('../utils/validators');

// All routes require authentication
router.use(authMiddleware);

// Get all permissions - requires permissions.read permission
router.get('/',
  checkPermission('permissions.read'),
  PermissionController.getAllPermissions
);

// Get permission by ID - requires permissions.read permission
router.get('/:id',
  checkPermission('permissions.read'),
  validators.uuidParam('id'),
  handleValidationErrors,
  PermissionController.getPermissionById
);

// Create permission - requires permissions.create permission
router.post('/',
  checkPermission('permissions.create'),
  validators.createPermission,
  handleValidationErrors,
  PermissionController.createPermission
);

// Update permission - requires permissions.update permission
router.put('/:id',
  checkPermission('permissions.update'),
  validators.uuidParam('id'),
  validators.updatePermission,
  handleValidationErrors,
  PermissionController.updatePermission
);

// Delete permission - requires permissions.delete permission
router.delete('/:id',
  checkPermission('permissions.delete'),
  validators.uuidParam('id'),
  handleValidationErrors,
  PermissionController.deletePermission
);

module.exports = router;
