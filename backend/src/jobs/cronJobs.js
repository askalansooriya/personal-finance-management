const cron = require('node-cron');
const { Op } = require('sequelize');
const { User, Transaction, Notification, UserSettings } = require('../models');
const logger = require('../utils/logger');

/**
 * Monthly summary notification — runs at 9:00 AM on the 1st of each month
 */
async function sendMonthlySummaries() {
  logger.info('[CRON] Running monthly summary job');
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  const monthLabel = lastMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  try {
    // Get users with monthly summary enabled
    const settings = await UserSettings.findAll({
      where: { notification_enabled: true, monthly_summary_enabled: true },
    });

    for (const setting of settings) {
      const userId = setting.user_id;

      const results = await Transaction.findAll({
        where: {
          user_id: userId,
          transaction_date: { [Op.between]: [lastMonth, lastMonthEnd] },
          is_deleted: false,
        },
        attributes: ['type', [Transaction.sequelize.fn('SUM', Transaction.sequelize.col('amount')), 'total']],
        group: ['type'],
        raw: true,
      });

      const totals = { income: 0, expense: 0 };
      results.forEach((r) => { totals[r.type] = parseFloat(r.total) || 0; });
      const savings = totals.income - totals.expense;
      const savingsRate = totals.income > 0
        ? ((savings / totals.income) * 100).toFixed(1)
        : 0;

      await Notification.create({
        user_id: userId,
        type: 'monthly_summary',
        title: `📊 ${monthLabel} Summary`,
        message: `Income: LKR ${totals.income.toLocaleString()} | Expenses: LKR ${totals.expense.toLocaleString()} | Savings: ${savingsRate}%`,
        metadata: { month: lastMonth.toISOString().slice(0, 7), ...totals, savingsRate },
      });
    }

    logger.info(`[CRON] Monthly summaries sent to ${settings.length} users`);
  } catch (error) {
    logger.error('[CRON] Monthly summary job failed:', error);
  }
}

function startCronJobs() {
  // Monthly summary: 9:00 AM on the 1st of every month
  cron.schedule('0 9 1 * *', sendMonthlySummaries, {
    timezone: 'Asia/Colombo',
  });

  logger.info('[CRON] Scheduled jobs started');
}

module.exports = { startCronJobs };
