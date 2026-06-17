const { Notification } = require('../models');

class NotificationService {
  async listForUser(userId, limit = 50) {
    const notifications = await Notification.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit,
    });
    const unreadCount = notifications.filter((n) => !n.is_read).length;
    return { notifications, unreadCount };
  }

  async markRead(userId, notificationId) {
    const notification = await Notification.findOne({
      where: { notification_id: notificationId, user_id: userId },
    });
    if (!notification) {
      const err = new Error('Notification not found');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
    await notification.update({ is_read: true });
    return notification;
  }

  async markAllRead(userId) {
    await Notification.update(
      { is_read: true },
      { where: { user_id: userId, is_read: false } }
    );
  }

  async delete(userId, notificationId) {
    const deleted = await Notification.destroy({
      where: { notification_id: notificationId, user_id: userId },
    });
    if (!deleted) {
      const err = new Error('Notification not found');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
  }
}

module.exports = new NotificationService();
