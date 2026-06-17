const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');

const Category = sequelize.define('Category', {
  category_id: {
    type: DataTypes.CHAR(36),
    primaryKey: true,
    defaultValue: () => uuidv4(),
  },
  user_id: {
    // NULL = system default category
    type: DataTypes.CHAR(36),
    allowNull: true,
    references: { model: 'users', key: 'user_id' },
    onDelete: 'CASCADE',
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  icon: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  color: {
    type: DataTypes.CHAR(7),
    allowNull: true,
    validate: { is: /^#[0-9A-Fa-f]{6}$/ },
  },
  type: {
    type: DataTypes.ENUM('income', 'expense', 'both'),
    allowNull: false,
  },
  is_default: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  tableName: 'categories',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Category;
