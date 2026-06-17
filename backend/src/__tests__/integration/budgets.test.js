/**
 * Integration tests — Budget endpoints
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
let categoryId;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  await request(app)
    .post('/api/v1/auth/register')
    .send({ full_name: 'Budget User', email: 'budget@example.com', password: 'Password1' });

  const loginRes = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'budget@example.com', password: 'Password1' });

  accessToken = loginRes.body.data.accessToken;

  const catRes = await request(app)
    .post('/api/v1/categories')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ name: 'Food', icon: '🍔', color: '#FF6B6B', type: 'expense' });

  categoryId = catRes.body.data.category_id;
});

afterAll(async () => {
  await sequelize.close();
});

describe('POST /api/v1/budgets', () => {
  it('creates a monthly budget', async () => {
    const res = await request(app)
      .post('/api/v1/budgets')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        category_id: categoryId,
        amount: 10000,
        period: 'monthly',
        start_date: '2025-12-01',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(parseFloat(res.body.data.amount)).toBe(10000);
    expect(res.body.data.period).toBe('monthly');
  });

  it('returns 400 for invalid period', async () => {
    const res = await request(app)
      .post('/api/v1/budgets')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ category_id: categoryId, amount: 5000, period: 'daily', start_date: '2025-12-01' });

    expect(res.status).toBe(400);
  });

  it('returns 401 without token', async () => {
    const res = await request(app)
      .post('/api/v1/budgets')
      .send({ category_id: categoryId, amount: 5000, period: 'monthly', start_date: '2025-12-01' });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/v1/budgets', () => {
  it('returns list of active budgets with usage', async () => {
    const res = await request(app)
      .get('/api/v1/budgets')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    // Each budget should have spent + percentage attached
    if (res.body.data.length > 0) {
      expect(res.body.data[0]).toHaveProperty('spent');
      expect(res.body.data[0]).toHaveProperty('percentage');
    }
  });
});

describe('GET /api/v1/budgets/summary', () => {
  it('returns budget vs actual summary', async () => {
    const res = await request(app)
      .get('/api/v1/budgets/summary')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('DELETE /api/v1/budgets/:id', () => {
  let budgetId;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/v1/budgets')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ category_id: categoryId, amount: 2000, period: 'weekly', start_date: '2025-12-16' });
    budgetId = res.body.data.budget_id;
  });

  it('deletes a budget', async () => {
    const res = await request(app)
      .delete(`/api/v1/budgets/${budgetId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
  });

  it('returns 404 after deletion', async () => {
    const res = await request(app)
      .get(`/api/v1/budgets/${budgetId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(404);
  });
});
