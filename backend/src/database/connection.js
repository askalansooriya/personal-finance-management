const { Sequelize } = require('sequelize');
const path = require('path');
const logger = require('../utils/logger');

const DB_DIALECT = process.env.DB_DIALECT || (process.env.DB_HOST ? 'mysql' : 'sqlite');

let sequelize;

if (DB_DIALECT === 'sqlite') {
  // Zero-config local development — stores data in a file
  const dbFile = process.env.SQLITE_FILE || path.join(__dirname, '..', '..', 'data', 'finance.sqlite');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbFile,
    logging: process.env.NODE_ENV === 'development' ? (msg) => logger.debug(msg) : false,
    define: { underscored: true, timestamps: true },
  });
  logger.info(`[DB] Using SQLite → ${dbFile}`);
} else {
  // Production MySQL
  sequelize = new Sequelize(
    process.env.DB_NAME || 'finance_app',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 3306,
      dialect: 'mysql',
      logging: process.env.NODE_ENV === 'development' ? (msg) => logger.debug(msg) : false,
      pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
      define: { underscored: true, timestamps: true },
    }
  );
  logger.info(`[DB] Using MySQL → ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME}`);
}

module.exports = { sequelize };
