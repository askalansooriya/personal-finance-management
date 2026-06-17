const Joi = require('joi');

const createBudgetSchema = Joi.object({
  category_id: Joi.string().uuid().required(),
  amount: Joi.number().positive().precision(2).required(),
  period: Joi.string().valid('weekly', 'monthly', 'yearly').required(),
  start_date: Joi.date().iso().required(),
  end_date: Joi.date().iso().min(Joi.ref('start_date')).optional().allow(null),
});

const updateBudgetSchema = Joi.object({
  amount: Joi.number().positive().precision(2).optional(),
  period: Joi.string().valid('weekly', 'monthly', 'yearly').optional(),
  start_date: Joi.date().iso().optional(),
  end_date: Joi.date().iso().optional().allow(null),
  is_active: Joi.boolean().optional(),
}).min(1);

module.exports = { createBudgetSchema, updateBudgetSchema };
