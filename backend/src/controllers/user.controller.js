const { User, UserSettings } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

class UserController {
  async getMe(req, res, next) {
    try {
      const user = await User.findByPk(req.user.user_id, {
        include: [{ model: UserSettings, as: 'settings' }],
      });
      return successResponse(res, user);
    } catch (err) {
      next(err);
    }
  }

  async updateMe(req, res, next) {
    try {
      const { full_name, currency, profile_picture } = req.body;
      const updates = {};
      if (full_name !== undefined) updates.full_name = full_name;
      if (currency !== undefined) updates.currency = currency;
      if (profile_picture !== undefined) updates.profile_picture = profile_picture;

      await User.unscoped().update(updates, { where: { user_id: req.user.user_id } });
      const updated = await User.findByPk(req.user.user_id);
      return successResponse(res, updated, 'Profile updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async deleteMe(req, res, next) {
    try {
      await User.unscoped().destroy({ where: { user_id: req.user.user_id } });
      return successResponse(res, null, 'Account deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  async getSettings(req, res, next) {
    try {
      let settings = await UserSettings.findOne({ where: { user_id: req.user.user_id } });
      if (!settings) {
        settings = await UserSettings.create({ user_id: req.user.user_id });
      }
      return successResponse(res, settings);
    } catch (err) {
      next(err);
    }
  }

  async updateSettings(req, res, next) {
    try {
      const [settings] = await UserSettings.upsert({
        user_id: req.user.user_id,
        ...req.body,
      });
      return successResponse(res, settings, 'Settings updated successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new UserController();
