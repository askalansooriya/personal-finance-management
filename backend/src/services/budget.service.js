const { Op } = require('sequelize');
const { Budget, Transaction, Category, Notification } = require('../models');

// Track which alerts have been sent this period to avoid duplicates
const alertCache = new Map(); // key: `${userId}:${categoryId}:${threshold}:${period}`

function getAlertCacheKey(userId, categoryId, threshold, periodStart) {
  return `${userId}:${categoryId}:${threshold}:${periodStart}`;
}

class BudgetService {
  async create(userId, data) {
    const budget = await Budget.create({ user_id: userId, ...data });
    return this.findById(userId, budget.budget_id);
  }

  async findAll(userId) {
    const budgets = await Budget.findAll({
      where: { user_id: userId, is_active: true },
      include: [{ model: Category, as: 'category', attributes: ['category_id', 'name', 'icon', 'color'] }],
      order: [['created_at', 'DESC']],
    });

    // Attach current usage to each budget
    const enriched = await Promise.all(budgets.map((b) => this.attachUsage(b)));
    return enriched;
  }

  async findById(userId, budgetId) {
    const budget = await Budget.findOne({
      where: { budget_id: budgetId, user_id: userId },
      include: [{ model: Category, as: 'category', attributes: ['category_id', 'name', 'icon', 'color'] }],
    });

    if (!budget) {
      const err = new Error('Budget not found');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    return this.attachUsage(budget);
  }

  async update(userId, budgetId, data) {
    const budget = await Budget.findOne({ where: { budget_id: budgetId, user_id: userId } });
    if (!budget) {
      const err = new Error('Budget not found');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
    await budget.update(data);
    return this.findById(userId, budgetId);
  }

  async delete(userId, budgetId) {
    const budget = await Budget.findOne({ where: { budget_id: budgetId, user_id: userId } });
    if (!budget) {
      const err = new Error('Budget not found');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
    await budget.destroy();
  }

  async getSummary(userId) {
    const budgets = await this.findAll(userId);
    return budgets.map((b) => ({
      budget_id: b.budget_id,
      category: b.category,
      budgeted: parseFloat(b.amount),
      spent: b.spent,
      remaining: parseFloat(b.amount) - b.spent,
      percentage: b.percentage,
      period: b.period,
      status: b.percentage >= 100 ? 'exceeded' : b.percentage >= 90 ? 'critical' : b.percentage >= 75 ? 'warning' : 'ok',
    }));
  }

  /**
   * Calculate spent amount for a budget within its period
   */
  async getSpentAmount(budget) {
    const { start, end } = this.getPeriodDates(budget);

    const result = await Transaction.findOne({
      where: {
        user_id: budget.user_id,
        category_id: budget.category_id,
        type: 'expense',
        transaction_date: { [Op.between]: [start, end] },
        is_deleted: false,
      },
      attributes: [[Transaction.sequelize.fn('SUM', Transaction.sequelize.col('amount')), 'total']],
      raw: true,
    });

    return parseFloat(result?.total) || 0;
  }

  getPeriodDates(budget) {
    const now = new Date();
    let start, end;

    if (budget.period === 'monthly') {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else if (budget.period === 'weekly') {
      const day = now.getDay();
      start = new Date(now);
      start.setDate(now.getDate() - day);
      end = new Date(start);
      end.setDate(start.getDate() + 6);
    } else {
      // yearly
      start = new Date(now.getFullYear(), 0, 1);
      end = new Date(now.getFullYear(), 11, 31);
    }

    return { start, end };
  }

  async attachUsage(budget) {
    const spent = await this.getSpentAmount(budget);
    const amount = parseFloat(budget.amount);
    const percentage = amount > 0 ? parseFloat(((spent / amount) * 100).toFixed(1)) : 0;

    return {
      ...budget.toJSON(),
      spent,
      percentage,
    };
  }

  /**
   * Check budgets and send alerts at 75%, 90%, 100%
   */
  async checkAndSendBudgetAlerts(userId, categoryId) {
    const budget = await Budget.findOne({
      where: { user_id: userId, category_id: categoryId, is_active: true },
      include: [{ model: Category, as: 'category', attributes: ['name'] }],
    });

    if (!budget) return;

    const spent = await this.getSpentAmount(budget);
    const percentage = (spent / parseFloat(budget.amount)) * 100;
    const { start } = this.getPeriodDates(budget);
    const periodKey = start.toISOString().split('T')[0];
    const categoryName = budget.category?.name || 'Budget';

    const thresholds = [
      { pct: 100, type: 'overspend',    msg: `You've exceeded your ${categoryName} budget!` },
      { pct: 90,  type: 'budget_alert', msg: `You've used 90% of your ${categoryName} budget.` },
      { pct: 75,  type: 'budget_alert', msg: `You've used 75% of your ${categoryName} budget.` },
    ];

    for (const { pct, type, msg } of thresholds) {
      if (percentage >= pct) {
        const key = getAlertCacheKey(userId, categoryId, pct, periodKey);
        if (!alertCache.has(key)) {
          alertCache.set(key, true);
          await Notification.create({
            user_id: userId,
            type,
            title: type === 'overspend' ? '⚠️ Budget Exceeded' : '💡 Budget Alert',
            message: msg,
            metadata: { budget_id: budget.budget_id, category_id: categoryId, threshold: pct, spent, limit: budget.amount },
          });
        }
        break; // Only send the highest applicable alert
      }
    }
  }
}

module.exports = new BudgetService();
