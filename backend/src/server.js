require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./database/connection');
const logger = require('./utils/logger');
const { startCronJobs } = require('./jobs/cronJobs');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Verify DB connection
    await sequelize.authenticate();
    logger.info('Database connection established successfully.');

    // Sync models — safe for both SQLite and MySQL dev environments
    await sequelize.sync({ alter: false, force: false });
    logger.info('Database models synchronized.');

    // Seed default categories if not already present
    await seedDefaultCategories();

    // Start scheduled jobs
    startCronJobs();

    app.listen(PORT, () => {
      logger.info(`🚀 Server running at http://localhost:${PORT}`);
      logger.info(`   Environment : ${process.env.NODE_ENV}`);
      logger.info(`   Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

async function seedDefaultCategories() {
  const { Category } = require('./models');
  const { DEFAULT_CATEGORIES } = require('./constants/categories');

  const count = await Category.count({ where: { user_id: null } });
  if (count === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await Category.findOrCreate({
        where: { name: cat.name, user_id: null },
        defaults: { ...cat, user_id: null, is_default: true },
      });
    }
    logger.info(`Seeded ${DEFAULT_CATEGORIES.length} default categories.`);
  }
}

startServer();
