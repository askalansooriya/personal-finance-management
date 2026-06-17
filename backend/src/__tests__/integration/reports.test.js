/**
 * Integration tests — Report endpoints
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET          = 'test_jwt_secret_at_least_32_chars_long__';
process.env.JWT_REFRESH_SECRET  = 'test_refresh_secret_at_least_32_chars__';
process.env.JWT_EXPIRES_IN      = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.AES_ENCRYPTION_KEY  = 'a'.repeat(64);

jest.mock('../../database/connection', () => {
  const { Sequelize } = require('sequelize');
  const sequelize = new Sequelize('sqlite::memory:', { logging: false });
  return { sequelize };
});

const request = require('supertest');
const app = require('../../app');
const { sequelize } = require('../../database/connection');

require('../../models');

let accessToken;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  await request(app)
    .post('/api/v1/auth/register')
    .send({ full_name: 'Report User', email: 'report@example.com', password: 'Password1' });

  const loginRes = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'report@example.com', password: 'Password1' });

  accessToken = loginRes.body.data.accessToken;

  // Seed some transactions for December 2025
  await request(app)
    .post('/api/v1/transactions')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ type: 'income', amount: 85000, transaction_date: '2025-12-01' });

  await request(app)
    .post('/api/v1/transactions')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ type: 'expense', amount: 12000, transaction_date: '2025-12-05' });

  await request(app)
    .post('/api/v1/transactions')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ type: 'expense', amount: 8000, transaction_date: '2025-12-10' });
});

afterAll(async () => {
  await sequelize.close();
});

describe('GET /api/v1/reports/monthly-summary', () => {
  it('returns correct income/expense totals for December 2025', async () => {
    const res = await request(app)
      .get('/api/v1/reports/monthly-summary?month=2025-12')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.month).toBe('2025-12');
    expect(res.body.data.income).toBe(85000);
    expect(res.body.data.expense).toBe(20000);
    expect(res.body.data.balance).toBe(65000);
    expect(res.body.data.savingsRate).toBeCloseTo(76.47, 1);
  });

  it('returns 400 for invalid month format', async () => {
    const res = await request(app)
      .get('/api/v1/reports/monthly-summary?month=December')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(400);
  });
});

describe('GET /api/v1/reports/trend', () => {
  it('returns 6-month trend data', async () => {
    const res = await request(app)
      .get('/api/v1/reports/trend')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data).toHaveLength(6);
    // Each item should have required fields
    res.body.data.forEach((point) => {
      expect(point).toHaveProperty('month');
      expect(point).toHaveProperty('totalIncome');
      expect(point).toHaveProperty('totalExpense');
      expect(point).toHaveProperty('savings');
      expect(point).toHaveProperty('savingsRate');
    });
  });
});

describe('GET /api/v1/reports/savings-rate', () => {
  it('calculates savings rate correctly', async () => {
    const res = await request(app)
      .get('/api/v1/reports/savings-rate')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('savingsRate');
    expect(res.body.data.income).toBe(85000);
    expect(res.body.data.expense).toBe(20000);
  });
});

describe('GET /api/v1/reports/category-breakdown', () => {
  it('returns category spending breakdown', async () => {
    const res = await request(app)
      .get('/api/v1/reports/category-breakdown')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
