const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/',               notificationController.list);
router.put('/read-all',       notificationController.markAllRead);
router.put('/:id/read',       notificationController.markRead);
router.delete('/:id',         notificationController.delete);

module.exports = router;
