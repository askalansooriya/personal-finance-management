/**
 * Manual migration runner — creates all tables from Sequelize models.
 * Equivalent to running CREATE TABLE statements from the spec.
 * Run: node src/database/migrate.js
 */
require('dotenv').config();
const { sequelize } = require('./connection');

// Import all models so their definitions are registered
require('../models');
const logger = require('../utils/logger');

async function migrate() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established.');

    // force: false  → safe (won't drop tables)
    // alter: true   → adds new columns; won't remove old ones
    await sequelize.sync({ alter: true });

    logger.info('✅ All tables created / updated successfully.');
    process.exit(0);
  } catch (error) {
    logger.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
