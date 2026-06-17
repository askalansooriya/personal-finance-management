const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');

const User = sequelize.define('User', {
  user_id: {
    type: DataTypes.CHAR(36),
    primaryKey: true,
    defaultValue: () => uuidv4(),
  },
  email: {
    type: DataTypes.STRING(255),
    unique: true,
    allowNull: false,
    validate: { isEmail: true },
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  full_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  profile_picture: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  currency: {
    type: DataTypes.CHAR(3),
    defaultValue: 'LKR',
  },
  is_email_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  email_verification_token: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  password_reset_otp: {
    type: DataTypes.STRING(6),
    allowNull: true,
  },
  password_reset_otp_expires: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  refresh_token: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  // Never return sensitive fields in JSON
  defaultScope: {
    attributes: { exclude: ['password_hash', 'refresh_token', 'email_verification_token', 'password_reset_otp', 'password_reset_otp_expires'] },
  },
  scopes: {
    withPassword: {
      attributes: { include: ['password_hash'] },
    },
    withRefreshToken: {
      attributes: { include: ['refresh_token'] },
    },
  },
});

module.exports = User;
