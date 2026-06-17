const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { User, UserSettings, Category } = require('../models');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { sendVerificationEmail, sendPasswordResetOTP } = require('../utils/email');
const { DEFAULT_CATEGORIES } = require('../constants/categories');
const logger = require('../utils/logger');

class AuthService {
  async register({ full_name, email, password }) {
    // Check duplicate email
    const existing = await User.unscoped().findOne({ where: { email } });
    if (existing) {
      const err = new Error('An account with this email already exists');
      err.statusCode = 409;
      err.code = 'EMAIL_EXISTS';
      throw err;
    }

    const password_hash = await bcrypt.hash(password, 12);
    const email_verification_token = uuidv4();

    const user = await User.unscoped().create({
      full_name,
      email,
      password_hash,
      email_verification_token,
    });

    // Create default settings
    await UserSettings.create({ user_id: user.user_id });

    // Seed default categories for this user
    const defaultCats = DEFAULT_CATEGORIES.map((cat) => ({
      ...cat,
      user_id: null, // system defaults have no user_id
      is_default: true,
    }));
    // Only create system defaults once (they are shared — user_id null)
    // User-specific custom categories are separate
    // We just return the shared ones for them via the categories service

    // Send verification email (non-blocking)
    sendVerificationEmail(email, full_name, email_verification_token).catch((err) =>
      logger.error('Email send failed:', err)
    );

    const { password_hash: _, email_verification_token: __, ...safeUser } = user.toJSON();
    return safeUser;
  }

  async verifyEmail(token) {
    const user = await User.unscoped().findOne({ where: { email_verification_token: token } });
    if (!user) {
      const err = new Error('Invalid or expired verification token');
      err.statusCode = 400;
      err.code = 'INVALID_TOKEN';
      throw err;
    }

    await user.update({ is_email_verified: true, email_verification_token: null });
    return true;
  }

  async login({ email, password }) {
    const user = await User.scope(['withPassword', 'withRefreshToken']).findOne({ where: { email } });
    if (!user) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const payload = { userId: user.user_id, email: user.email };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken({ userId: user.user_id });

    // Store hashed refresh token
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await user.update({ refresh_token: refreshTokenHash });

    return {
      accessToken,
      refreshToken,
      user: {
        user_id: user.user_id,
        email: user.email,
        full_name: user.full_name,
        currency: user.currency,
        profile_picture: user.profile_picture,
        is_email_verified: user.is_email_verified,
      },
    };
  }

  async refreshToken(refreshTokenInput) {
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshTokenInput);
    } catch {
      const err = new Error('Invalid or expired refresh token');
      err.statusCode = 401;
      err.code = 'INVALID_REFRESH_TOKEN';
      throw err;
    }

    const user = await User.scope('withRefreshToken').findByPk(decoded.userId);
    if (!user || !user.refresh_token) {
      const err = new Error('Refresh token not found');
      err.statusCode = 401;
      err.code = 'INVALID_REFRESH_TOKEN';
      throw err;
    }

    const isValid = await bcrypt.compare(refreshTokenInput, user.refresh_token);
    if (!isValid) {
      const err = new Error('Refresh token mismatch');
      err.statusCode = 401;
      err.code = 'INVALID_REFRESH_TOKEN';
      throw err;
    }

    // Rotate tokens
    const newAccessToken = generateAccessToken({ userId: user.user_id, email: user.email });
    const newRefreshToken = generateRefreshToken({ userId: user.user_id });
    const newHash = await bcrypt.hash(newRefreshToken, 10);
    await user.update({ refresh_token: newHash });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async logout(userId) {
    await User.unscoped().update({ refresh_token: null }, { where: { user_id: userId } });
  }

  async forgotPassword(email) {
    const user = await User.unscoped().findOne({ where: { email } });
    // Always respond success to prevent email enumeration
    if (!user) return;

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    const hashedOtp = await bcrypt.hash(otp, 10);
    await user.update({ password_reset_otp: hashedOtp, password_reset_otp_expires: expires });

    sendPasswordResetOTP(email, user.full_name, otp).catch((err) =>
      logger.error('OTP email failed:', err)
    );
  }

  async resetPassword({ email, otp, new_password }) {
    const user = await User.unscoped().findOne({
      where: { email },
      attributes: { include: ['password_reset_otp', 'password_reset_otp_expires'] },
    });

    if (!user || !user.password_reset_otp || !user.password_reset_otp_expires) {
      const err = new Error('Invalid or expired OTP');
      err.statusCode = 400;
      err.code = 'INVALID_OTP';
      throw err;
    }

    if (new Date() > user.password_reset_otp_expires) {
      const err = new Error('OTP has expired');
      err.statusCode = 400;
      err.code = 'OTP_EXPIRED';
      throw err;
    }

    const isMatch = await bcrypt.compare(otp, user.password_reset_otp);
    if (!isMatch) {
      const err = new Error('Invalid OTP');
      err.statusCode = 400;
      err.code = 'INVALID_OTP';
      throw err;
    }

    const password_hash = await bcrypt.hash(new_password, 12);
    await user.update({
      password_hash,
      password_reset_otp: null,
      password_reset_otp_expires: null,
      refresh_token: null, // invalidate all sessions
    });
  }
}

module.exports = new AuthService();
