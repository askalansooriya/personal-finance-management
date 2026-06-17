const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  registerSchema, loginSchema, forgotPasswordSchema,
  resetPasswordSchema, refreshTokenSchema,
} = require('../validators/auth.validator');

// Strict rate limit for auth endpoints — disabled in test env
const authLimiter = process.env.NODE_ENV === 'test'
  ? (req, res, next) => next()
  : rateLimit({
      windowMs: 60 * 1000, // 1 minute
      max: 5,
      message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many attempts, please wait 1 minute.' } },
    });

router.post('/register',       authLimiter, validate(registerSchema),       authController.register);
router.get('/verify-email',    authController.verifyEmail);
router.post('/login',          authLimiter, validate(loginSchema),           authController.login);
router.post('/refresh',        validate(refreshTokenSchema),                 authController.refreshToken);
router.post('/logout',         authenticate,                                 authController.logout);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema),               authController.resetPassword);

module.exports = router;
