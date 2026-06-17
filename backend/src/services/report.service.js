const { Op, fn, col, literal } = require('sequelize');
const { Transaction, Category } = require('../models');
const { sequelize } = require('../database/connection');

class ReportService {
  /**
   * Income vs expense totals for a given month (YYYY-MM)
   */
  async getMonthlySummary(userId, monthStr) {
    const [year, month] = monthStr.split('-').map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const results = await Transaction.findAll({
      where: {
        user_id: userId,
        transaction_date: { [Op.between]: [startDate, endDate] },
        is_deleted: false,
      },
      attributes: ['type', [fn('SUM', col('amount')), 'total']],
      group: ['type'],
      raw: true,
    });

    const totals = { income: 0, expense: 0 };
    results.forEach((r) => { totals[r.type] = parseFloat(r.total) || 0; });

    const balance = totals.income - totals.expense;
    const savingsRate = totals.income > 0
      ? parseFloat(((balance / totals.income) * 100).toFixed(2))
      : 0;

    return { month: monthStr, ...totals, balance, savingsRate };
  }

  /**
   * Spending breakdown by category for a date range
   */
  async getCategoryBreakdown(userId, from, to) {
    const where = { user_id: userId, type: 'expense', is_deleted: false };
    if (from || to) {
      where.transaction_date = {};
      if (from) where.transaction_date[Op.gte] = from;
      if (to) where.transaction_date[Op.lte] = to;
    }

    const results = await Transaction.findAll({
      where,
      attributes: [
        [Transaction.sequelize.col('Transaction.category_id'), 'category_id'],
        [fn('SUM', col('Transaction.amount')), 'total'],
        [fn('COUNT', col('Transaction.transaction_id')), 'count'],
      ],
      include: [{
        model: Category,
        as: 'category',
        attributes: ['name', 'icon', 'color'],
      }],
      group: ['Transaction.category_id', 'category.category_id'],
      order: [[literal('total'), 'DESC']],
      raw: false,
    });

    const totalSpend = results.reduce((sum, r) => sum + parseFloat(r.getDataValue('total')), 0);

    return results.map((r) => ({
      category_id: r.category_id,
      category: r.category,
      total: parseFloat(r.getDataValue('total')),
      count: parseInt(r.getDataValue('count')),
      percentage: totalSpend > 0
        ? parseFloat(((parseFloat(r.getDataValue('total')) / totalSpend) * 100).toFixed(1))
        : 0,
    }));
  }

  /**
   * 6-month trend: income / expense / savings per month
   */
  async getSixMonthTrend(userId) {
    const months = this.getLast6Months();

    const trend = await Promise.all(months.map(async (monthStr) => {
      const [year, month] = monthStr.split('-').map(Number);
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);

      const results = await Transaction.findAll({
        where: {
          user_id: userId,
          transaction_date: { [Op.between]: [startDate, endDate] },
          is_deleted: false,
        },
        attributes: ['type', [fn('SUM', col('amount')), 'total']],
        group: ['type'],
        raw: true,
      });

      const totals = { income: 0, expense: 0 };
      results.forEach((r) => { totals[r.type] = parseFloat(r.total) || 0; });

      const savings = totals.income - totals.expense;
      const savingsRate = totals.income > 0
        ? parseFloat(((savings / totals.income) * 100).toFixed(1))
        : 0;

      // Use totalIncome / totalExpense keys so the frontend chart and tests align
      return {
        month: monthStr,
        totalIncome: totals.income,
        totalExpense: totals.expense,
        savings,
        savingsRate,
      };
    }));

    return trend;
  }

  /**
   * Savings rate across a date range (or last 6 months by default)
   */
  async getSavingsRate(userId, from, to) {
    const where = { user_id: userId, is_deleted: false };
    if (from || to) {
      where.transaction_date = {};
      if (from) where.transaction_date[Op.gte] = from;
      if (to) where.transaction_date[Op.lte] = to;
    }

    const results = await Transaction.findAll({
      where,
      attributes: ['type', [fn('SUM', col('amount')), 'total']],
      group: ['type'],
      raw: true,
    });

    const totals = { income: 0, expense: 0 };
    results.forEach((r) => { totals[r.type] = parseFloat(r.total) || 0; });

    const savings = totals.income - totals.expense;
    const savingsRate = totals.income > 0
      ? parseFloat(((savings / totals.income) * 100).toFixed(2))
      : 0;

    return { ...totals, savings, savingsRate };
  }

  getLast6Months() {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      months.push(`${y}-${m}`);
    }
    return months;
  }
}

module.exports = new ReportService();
