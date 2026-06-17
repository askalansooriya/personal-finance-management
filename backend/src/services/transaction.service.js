const { Op } = require('sequelize');
const { Transaction, Category, Budget, Notification } = require('../models');
const budgetService = require('./budget.service');

// Auto-categorize based on description keywords
const CATEGORY_KEYWORDS = {
  'Food & Dining':       ['lunch', 'dinner', 'breakfast', 'restaurant', 'cafe', 'food', 'pizza', 'burger', 'coffee', 'tea'],
  'Transport':           ['bus', 'taxi', 'uber', 'fuel', 'petrol', 'grab', 'train', 'tuk', 'three-wheel'],
  'Housing & Utilities': ['rent', 'electricity', 'water', 'internet', 'maintenance', 'repair', 'gas'],
  'Health & Medical':    ['pharmacy', 'doctor', 'hospital', 'medicine', 'clinic', 'dental', 'health'],
  'Entertainment':       ['netflix', 'cinema', 'movie', 'game', 'spotify', 'youtube', 'concert'],
  'Shopping':            ['shop', 'mall', 'clothes', 'shoes', 'purchase', 'buy'],
  'Education':           ['school', 'university', 'course', 'book', 'tuition', 'class'],
  'Salary':              ['salary', 'payroll', 'wage', 'income'],
  'Freelance':           ['freelance', 'contract', 'project payment', 'client'],
};

function autoDetectCategory(description) {
  if (!description) return null;
  const lower = description.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return category;
    }
  }
  return null;
}

class TransactionService {
  async create(userId, data) {
    const transaction = await Transaction.create({
      user_id: userId,
      ...data,
    });

    // Trigger budget monitoring asynchronously
    if (data.type === 'expense' && data.category_id) {
      budgetService.checkAndSendBudgetAlerts(userId, data.category_id).catch(() => {});
    }

    return this.findById(userId, transaction.transaction_id);
  }

  async findAll(userId, filters) {
    const {
      type, category_id, from, to, search,
      page = 1, limit = 20, sort = 'date_desc',
    } = filters;

    const where = { user_id: userId, is_deleted: false };

    if (type) where.type = type;
    if (category_id) where.category_id = category_id;
    if (search) where.description = { [Op.like]: `%${search}%` };

    if (from || to) {
      where.transaction_date = {};
      if (from) where.transaction_date[Op.gte] = from;
      if (to) where.transaction_date[Op.lte] = to;
    }

    const sortMap = {
      date_desc: [['transaction_date', 'DESC'], ['created_at', 'DESC']],
      date_asc:  [['transaction_date', 'ASC']],
      amount_desc: [['amount', 'DESC']],
      amount_asc:  [['amount', 'ASC']],
    };

    const offset = (page - 1) * limit;
    const { count, rows } = await Transaction.findAndCountAll({
      where,
      include: [{ model: Category, as: 'category', attributes: ['category_id', 'name', 'icon', 'color', 'type'] }],
      order: sortMap[sort] || sortMap.date_desc,
      limit,
      offset,
    });

    return {
      transactions: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  async findById(userId, transactionId) {
    const transaction = await Transaction.findOne({
      where: { transaction_id: transactionId, user_id: userId, is_deleted: false },
      include: [{ model: Category, as: 'category', attributes: ['category_id', 'name', 'icon', 'color', 'type'] }],
    });

    if (!transaction) {
      const err = new Error('Transaction not found');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    return transaction;
  }

  async update(userId, transactionId, data) {
    const transaction = await this.findById(userId, transactionId);
    await transaction.update(data);
    return this.findById(userId, transactionId);
  }

  async softDelete(userId, transactionId) {
    const transaction = await this.findById(userId, transactionId);
    await transaction.update({ is_deleted: true });
  }

  async getSuggestedCategory(description) {
    return autoDetectCategory(description);
  }

  /**
   * Get monthly totals for income and expense
   */
  async getMonthlyTotals(userId, year, month) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const results = await Transaction.findAll({
      where: {
        user_id: userId,
        transaction_date: { [Op.between]: [startDate, endDate] },
      },
      attributes: [
        'type',
        [Transaction.sequelize.fn('SUM', Transaction.sequelize.col('amount')), 'total'],
      ],
      group: ['type'],
      raw: true,
    });

    const totals = { income: 0, expense: 0 };
    results.forEach((r) => {
      totals[r.type] = parseFloat(r.total) || 0;
    });

    return {
      income: totals.income,
      expense: totals.expense,
      balance: totals.income - totals.expense,
      savingsRate: totals.income > 0
        ? parseFloat(((totals.income - totals.expense) / totals.income * 100).toFixed(2))
        : 0,
    };
  }
}

module.exports = new TransactionService();
