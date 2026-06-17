const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');

const UserSettings = sequelize.define('UserSettings', {
  setting_id: {
    type: DataTypes.CHAR(36),
    primaryKey: true,
    defaultValue: () => uuidv4(),
  },
  user_id: {
    type: DataTypes.CHAR(36),
    allowNull: false,
    unique: true,
    references: { model: 'users', key: 'user_id' },
    onDelete: 'CASCADE',
  },
  monthly_income_goal: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true,
  },
  savings_goal_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: { min: 0, max: 100 },
  },
  notification_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  budget_alert_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  monthly_summary_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  daily_reminder_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  theme: {
    type: DataTypes.ENUM('light', 'dark', 'system'),
    defaultValue: 'system',
  },
  language: {
    type: DataTypes.STRING(10),
    defaultValue: 'en',
  },
}, {
  tableName: 'user_settings',
  timestamps: true,
  createdAt: false,
  updatedAt: 'updated_at',
});

module.exports = UserSettings;
