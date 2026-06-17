const authService = require('../services/auth.service');
const { successResponse, createdResponse, errorResponse } = require('../utils/response');

class AuthController {
  async register(req, res, next) {
    try {
      const user = await authService.register(req.body);
      return createdResponse(res, { user }, 'Account created. Please verify your email.');
    } catch (err) {
      next(err);
    }
  }

  async verifyEmail(req, res, next) {
    try {
      await authService.verifyEmail(req.query.token);
      return successResponse(res, null, 'Email verified successfully');
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      return successResponse(res, result, 'Login successful');
    } catch (err) {
      next(err);
    }
  }

  async refreshToken(req, res, next) {
    try {
      const { refresh_token } = req.body;
      const tokens = await authService.refreshToken(refresh_token);
      return successResponse(res, tokens, 'Token refreshed');
    } catch (err) {
      next(err);
    }
  }

  async logout(req, res, next) {
    try {
      await authService.logout(req.user.user_id);
      return successResponse(res, null, 'Logged out successfully');
    } catch (err) {
      next(err);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      await authService.forgotPassword(req.body.email);
      return successResponse(res, null, 'If this email exists, an OTP has been sent.');
    } catch (err) {
      next(err);
    }
  }

  async resetPassword(req, res, next) {
    try {
      await authService.resetPassword(req.body);
      return successResponse(res, null, 'Password reset successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
