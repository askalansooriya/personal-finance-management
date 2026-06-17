const Joi = require('joi');

const createCategorySchema = Joi.object({
  name:  Joi.string().min(1).max(100).required(),
  icon:  Joi.string().max(50).optional().allow('', null),
  color: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).optional().allow(null)
    .messages({ 'string.pattern.base': 'Color must be a valid hex code (e.g. #FF6B6B)' }),
  type:  Joi.string().valid('income', 'expense', 'both').required(),
});

const updateCategorySchema = Joi.object({
  name:  Joi.string().min(1).max(100).optional(),
  icon:  Joi.string().max(50).optional().allow('', null),
  color: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).optional().allow(null),
  type:  Joi.string().valid('income', 'expense', 'both').optional(),
}).min(1);

module.exports = { createCategorySchema, updateCategorySchema };
