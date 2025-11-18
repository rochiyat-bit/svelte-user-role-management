const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { validators, handleValidationErrors } = require('../utils/validators');

// Public routes
router.post('/register', validators.register, handleValidationErrors, AuthController.register);
router.post('/login', validators.login, handleValidationErrors, AuthController.login);
router.post('/refresh', AuthController.refreshToken);

// Protected routes
router.use(authMiddleware);
router.post('/logout', AuthController.logout);
router.get('/me', AuthController.getProfile);
router.put('/change-password', validators.changePassword, handleValidationErrors, AuthController.changePassword);

module.exports = router;
