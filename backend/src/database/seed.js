/**
 * Seed default categories into the database.
 * Run: node src/database/seed.js
 */
require('dotenv').config();
const { sequelize } = require('./connection');
const Category = require('../models/Category');
const { DEFAULT_CATEGORIES } = require('../constants/categories');
const logger = require('../utils/logger');

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    for (const cat of DEFAULT_CATEGORIES) {
      await Category.findOrCreate({
        where: { name: cat.name, user_id: null },
        defaults: { ...cat, user_id: null, is_default: true },
      });
    }

    logger.info(`✅ Seeded ${DEFAULT_CATEGORIES.length} default categories`);
    process.exit(0);
  } catch (error) {
    logger.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
