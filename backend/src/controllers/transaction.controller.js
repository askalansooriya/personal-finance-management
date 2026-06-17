const transactionService = require('../services/transaction.service');
const { successResponse, createdResponse, paginatedResponse } = require('../utils/response');

class TransactionController {
  async create(req, res, next) {
    try {
      const transaction = await transactionService.create(req.user.user_id, req.body);
      return createdResponse(res, transaction, 'Transaction created successfully');
    } catch (err) {
      next(err);
    }
  }

  async list(req, res, next) {
    try {
      const { transactions, pagination } = await transactionService.findAll(req.user.user_id, req.query);
      return paginatedResponse(res, transactions, pagination);
    } catch (err) {
      next(err);
    }
  }

  async getOne(req, res, next) {
    try {
      const transaction = await transactionService.findById(req.user.user_id, req.params.id);
      return successResponse(res, transaction);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const transaction = await transactionService.update(req.user.user_id, req.params.id, req.body);
      return successResponse(res, transaction, 'Transaction updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async delete(req, res, next) {
    try {
      await transactionService.softDelete(req.user.user_id, req.params.id);
      return successResponse(res, null, 'Transaction deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  async suggestCategory(req, res, next) {
    try {
      const { description } = req.query;
      const category = await transactionService.getSuggestedCategory(description);
      return successResponse(res, { suggested_category: category });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new TransactionController();
