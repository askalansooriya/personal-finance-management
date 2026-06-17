const { Notification } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

class NotificationController {
  async list(req, res, next) {
    try {
      const notifications = await Notification.findAll({
        where: { user_id: req.user.user_id },
        order: [['created_at', 'DESC']],
        limit: 50,
      });
      const unreadCount = notifications.filter((n) => !n.is_read).length;
      return successResponse(res, { notifications, unreadCount });
    } catch (err) {
      next(err);
    }
  }

  async markRead(req, res, next) {
    try {
      const notification = await Notification.findOne({
        where: { notification_id: req.params.id, user_id: req.user.user_id },
      });

      if (!notification) {
        return errorResponse(res, 'NOT_FOUND', 'Notification not found', 404);
      }

      await notification.update({ is_read: true });
      return successResponse(res, notification, 'Notification marked as read');
    } catch (err) {
      next(err);
    }
  }

  async markAllRead(req, res, next) {
    try {
      await Notification.update(
        { is_read: true },
        { where: { user_id: req.user.user_id, is_read: false } }
      );
      return successResponse(res, null, 'All notifications marked as read');
    } catch (err) {
      next(err);
    }
  }

  async delete(req, res, next) {
    try {
      const deleted = await Notification.destroy({
        where: { notification_id: req.params.id, user_id: req.user.user_id },
      });

      if (!deleted) {
        return errorResponse(res, 'NOT_FOUND', 'Notification not found', 404);
      }

      return successResponse(res, null, 'Notification deleted');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new NotificationController();
