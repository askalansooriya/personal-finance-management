const Joi = require('joi');

const createTransactionSchema = Joi.object({
  type: Joi.string().valid('income', 'expense').required(),
  amount: Joi.number().positive().precision(2).required(),
  category_id: Joi.string().uuid().optional().allow(null),
  description: Joi.string().max(255).optional().allow('', null),
  transaction_date: Joi.date().iso().max('now').required(),
});

const updateTransactionSchema = Joi.object({
  type: Joi.string().valid('income', 'expense').optional(),
  amount: Joi.number().positive().precision(2).optional(),
  category_id: Joi.string().uuid().optional().allow(null),
  description: Joi.string().max(255).optional().allow('', null),
  transaction_date: Joi.date().iso().max('now').optional(),
}).min(1);

const listTransactionQuerySchema = Joi.object({
  type: Joi.string().valid('income', 'expense').optional(),
  category_id: Joi.string().uuid().optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  search: Joi.string().max(100).optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().valid('date_asc', 'date_desc', 'amount_asc', 'amount_desc').default('date_desc'),
});

module.exports = { createTransactionSchema, updateTransactionSchema, listTransactionQuerySchema };
