const AuthService = require('../services/authService');
const ResponseHelper = require('../utils/responseHelper');

class AuthController {
  /**
   * Register new user
   */
  static async register(req, res, next) {
    try {
      const userData = req.body;
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      const result = await AuthService.register(userData, requestInfo);

      return ResponseHelper.created(res, result, 'User registered successfully');
    } catch (error) {
      if (error.message.includes('already exists')) {
        return ResponseHelper.conflict(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Login user
   */
  static async login(req, res, next) {
    try {
      const { username, password } = req.body;
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      const result = await AuthService.login(username, password, requestInfo);

      // Set refresh token in httpOnly cookie
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      return ResponseHelper.success(res, {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken
      }, 'Login successful');
    } catch (error) {
      if (error.message.includes('Invalid') || error.message.includes('inactive')) {
        return ResponseHelper.unauthorized(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Refresh access token
   */
  static async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return ResponseHelper.badRequest(res, 'Refresh token is required');
      }

      const result = await AuthService.refreshToken(refreshToken);

      return ResponseHelper.success(res, result, 'Token refreshed successfully');
    } catch (error) {
      if (error.message.includes('expired') || error.message.includes('Invalid')) {
        return ResponseHelper.unauthorized(res, error.message);
      }
      next(error);
    }
  }

  /**
   * Logout user
   */
  static async logout(req, res) {
    // Clear refresh token cookie
    res.clearCookie('refreshToken');

    return ResponseHelper.success(res, null, 'Logout successful');
  }

  /**
   * Get current user profile
   */
  static async getProfile(req, res, next) {
    try {
      const profile = await AuthService.getProfile(req.userId);

      return ResponseHelper.success(res, { user: profile }, 'Profile retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Change password
   */
  static async changePassword(req, res, next) {
    try {
      const { current_password, new_password } = req.body;
      const requestInfo = {
        ip: req.ip,
        userAgent: req.get('user-agent')
      };

      await AuthService.changePassword(
        req.userId,
        current_password,
        new_password,
        requestInfo
      );

      return ResponseHelper.success(res, null, 'Password changed successfully');
    } catch (error) {
      if (error.message.includes('incorrect')) {
        return ResponseHelper.badRequest(res, error.message);
      }
      next(error);
    }
  }
}

module.exports = AuthController;
