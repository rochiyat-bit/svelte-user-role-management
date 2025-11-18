const express = require('express');
const router = express.Router();
const AuditController = require('../controllers/auditController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');
const { validators, handleValidationErrors } = require('../utils/validators');

// All routes require authentication
router.use(authMiddleware);

// Get audit logs with filters - requires audit.read permission
router.get('/',
  checkPermission('audit.read'),
  validators.pagination,
  handleValidationErrors,
  AuditController.getLogs
);

// Get audit log by ID - requires audit.read permission
router.get('/:id',
  checkPermission('audit.read'),
  validators.uuidParam('id'),
  handleValidationErrors,
  AuditController.getLogById
);

// Get recent activity - requires audit.read permission
router.get('/recent/activity',
  checkPermission('audit.read'),
  AuditController.getRecentActivity
);

module.exports = router;
