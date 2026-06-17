const Joi = require('joi');

const updateProfileSchema = Joi.object({
  full_name:       Joi.string().min(2).max(150).optional(),
  currency:        Joi.string().length(3).uppercase().optional(),
  profile_picture: Joi.string().uri().optional().allow(null),
}).min(1);

const updateSettingsSchema = Joi.object({
  monthly_income_goal:       Joi.number().min(0).optional().allow(null),
  savings_goal_percentage:   Joi.number().min(0).max(100).optional().allow(null),
  notification_enabled:      Joi.boolean().optional(),
  budget_alert_enabled:      Joi.boolean().optional(),
  monthly_summary_enabled:   Joi.boolean().optional(),
  daily_reminder_enabled:    Joi.boolean().optional(),
  theme:                     Joi.string().valid('light', 'dark', 'system').optional(),
  language:                  Joi.string().max(10).optional(),
}).min(1);

module.exports = { updateProfileSchema, updateSettingsSchema };
