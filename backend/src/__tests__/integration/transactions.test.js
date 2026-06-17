/**
 * Integration tests — Transaction endpoints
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

  // Register + login to get a token
  await request(app)
    .post('/api/v1/auth/register')
    .send({ full_name: 'Tx User', email: 'tx@example.com', password: 'Password1' });

  const loginRes = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'tx@example.com', password: 'Password1' });

  accessToken = loginRes.body.data.accessToken;

  // Create a category to use in transactions
  const catRes = await request(app)
    .post('/api/v1/categories')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ name: 'Food', icon: '🍔', color: '#FF6B6B', type: 'expense' });

  categoryId = catRes.body.data.category_id;
});

afterAll(async () => {
  await sequelize.close();
});

describe('POST /api/v1/transactions', () => {
  it('creates an expense transaction', async () => {
    const res = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        type: 'expense',
        amount: 500.00,
        category_id: categoryId,
        transaction_date: '2025-12-19',
        description: 'Lunch at cafe',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(parseFloat(res.body.data.amount)).toBe(500);
    expect(res.body.data.type).toBe('expense');
  });

  it('creates an income transaction', async () => {
    const res = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ type: 'income', amount: 85000, transaction_date: '2025-12-01' });

    expect(res.status).toBe(201);
    expect(res.body.data.type).toBe('income');
  });

  it('returns 401 without auth token', async () => {
    const res = await request(app)
      .post('/api/v1/transactions')
      .send({ type: 'expense', amount: 100, transaction_date: '2025-12-19' });

    expect(res.status).toBe(401);
  });

  it('returns 400 when amount is negative', async () => {
    const res = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ type: 'expense', amount: -50, transaction_date: '2025-12-19' });

    expect(res.status).toBe(400);
  });

  it('returns 400 when type is missing', async () => {
    const res = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ amount: 100, transaction_date: '2025-12-19' });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/v1/transactions', () => {
  it('returns a paginated list of transactions', async () => {
    const res = await request(app)
      .get('/api/v1/transactions')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toBeDefined();
    expect(res.body.pagination.total).toBeGreaterThanOrEqual(2);
  });

  it('filters by type=expense', async () => {
    const res = await request(app)
      .get('/api/v1/transactions?type=expense')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    res.body.data.forEach((t) => expect(t.type).toBe('expense'));
  });

  it('filters by type=income', async () => {
    const res = await request(app)
      .get('/api/v1/transactions?type=income')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    res.body.data.forEach((t) => expect(t.type).toBe('income'));
  });
});

describe('PUT /api/v1/transactions/:id', () => {
  let txId;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ type: 'expense', amount: 200, transaction_date: '2025-12-20' });
    txId = res.body.data.transaction_id;
  });

  it('updates amount and description', async () => {
    const res = await request(app)
      .put(`/api/v1/transactions/${txId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ amount: 350, description: 'Updated note' });

    expect(res.status).toBe(200);
    expect(parseFloat(res.body.data.amount)).toBe(350);
    expect(res.body.data.description).toBe('Updated note');
  });
});

describe('DELETE /api/v1/transactions/:id', () => {
  let txId;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ type: 'expense', amount: 100, transaction_date: '2025-12-21' });
    txId = res.body.data.transaction_id;
  });

  it('soft-deletes a transaction', async () => {
    const res = await request(app)
      .delete(`/api/v1/transactions/${txId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);

    // Should no longer appear in list
    const listRes = await request(app)
      .get(`/api/v1/transactions/${txId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(listRes.status).toBe(404);
  });
});
