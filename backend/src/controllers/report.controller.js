const reportService = require('../services/report.service');
const { successResponse, errorResponse } = require('../utils/response');

class ReportController {
  async monthlySummary(req, res, next) {
    try {
      const month = req.query.month || new Date().toISOString().slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return errorResponse(res, 'VALIDATION_ERROR', 'month must be in YYYY-MM format');
      }
      const data = await reportService.getMonthlySummary(req.user.user_id, month);
      return successResponse(res, data);
    } catch (err) {
      next(err);
    }
  }

  async categoryBreakdown(req, res, next) {
    try {
      const { from, to } = req.query;
      const data = await reportService.getCategoryBreakdown(req.user.user_id, from, to);
      return successResponse(res, data);
    } catch (err) {
      next(err);
    }
  }

  async trend(req, res, next) {
    try {
      const data = await reportService.getSixMonthTrend(req.user.user_id);
      return successResponse(res, data);
    } catch (err) {
      next(err);
    }
  }

  async savingsRate(req, res, next) {
    try {
      const { from, to } = req.query;
      const data = await reportService.getSavingsRate(req.user.user_id, from, to);
      return successResponse(res, data);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ReportController();
