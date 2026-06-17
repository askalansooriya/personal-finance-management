const budgetService = require('../services/budget.service');
const { successResponse, createdResponse } = require('../utils/response');

class BudgetController {
  async create(req, res, next) {
    try {
      const budget = await budgetService.create(req.user.user_id, req.body);
      return createdResponse(res, budget, 'Budget created successfully');
    } catch (err) {
      next(err);
    }
  }

  async list(req, res, next) {
    try {
      const budgets = await budgetService.findAll(req.user.user_id);
      return successResponse(res, budgets);
    } catch (err) {
      next(err);
    }
  }

  async getOne(req, res, next) {
    try {
      const budget = await budgetService.findById(req.user.user_id, req.params.id);
      return successResponse(res, budget);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const budget = await budgetService.update(req.user.user_id, req.params.id, req.body);
      return successResponse(res, budget, 'Budget updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async delete(req, res, next) {
    try {
      await budgetService.delete(req.user.user_id, req.params.id);
      return successResponse(res, null, 'Budget deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  async getSummary(req, res, next) {
    try {
      const summary = await budgetService.getSummary(req.user.user_id);
      return successResponse(res, summary);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new BudgetController();
