const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { updateProfileSchema, updateSettingsSchema } = require('../validators/user.validator');

router.use(authenticate);

router.get('/me',           userController.getMe);
router.put('/me',           validate(updateProfileSchema),  userController.updateMe);
router.delete('/me',        userController.deleteMe);
router.get('/me/settings',  userController.getSettings);
router.put('/me/settings',  validate(updateSettingsSchema), userController.updateSettings);

module.exports = router;
