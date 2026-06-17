const { User, UserSettings } = require('../models');

class UserService {
  async getProfile(userId) {
    const user = await User.findByPk(userId, {
      include: [{ model: UserSettings, as: 'settings' }],
    });
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
    return user;
  }

  async updateProfile(userId, { full_name, currency, profile_picture }) {
    const updates = {};
    if (full_name !== undefined)      updates.full_name      = full_name;
    if (currency !== undefined)        updates.currency       = currency;
    if (profile_picture !== undefined) updates.profile_picture = profile_picture;

    await User.unscoped().update(updates, { where: { user_id: userId } });
    return this.getProfile(userId);
  }

  async deleteAccount(userId) {
    const deleted = await User.unscoped().destroy({ where: { user_id: userId } });
    if (!deleted) {
      const err = new Error('User not found');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
  }

  async getSettings(userId) {
    let settings = await UserSettings.findOne({ where: { user_id: userId } });
    if (!settings) {
      settings = await UserSettings.create({ user_id: userId });
    }
    return settings;
  }

  async updateSettings(userId, data) {
    const [settings] = await UserSettings.upsert({ user_id: userId, ...data });
    return settings;
  }
}

module.exports = new UserService();
