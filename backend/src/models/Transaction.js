const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');

const Transaction = sequelize.define('Transaction', {
  transaction_id: {
    type: DataTypes.CHAR(36),
    primaryKey: true,
    defaultValue: () => uuidv4(),
  },
  user_id: {
    type: DataTypes.CHAR(36),
    allowNull: false,
    references: { model: 'users', key: 'user_id' },
    onDelete: 'CASCADE',
  },
  category_id: {
    type: DataTypes.CHAR(36),
    allowNull: true,
    references: { model: 'categories', key: 'category_id' },
    onDelete: 'SET NULL',
  },
  type: {
    type: DataTypes.ENUM('income', 'expense'),
    allowNull: false,
  },
  amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    validate: { min: 0.01 },
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  transaction_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  is_deleted: {
    // Soft delete
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  tableName: 'transactions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Transaction;
