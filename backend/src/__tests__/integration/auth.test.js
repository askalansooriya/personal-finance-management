/**
 * Integration tests — Auth endpoints
 * Uses an in-memory SQLite database so no MySQL instance is needed.
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET          = 'test_jwt_secret_at_least_32_chars_long__';
process.env.JWT_REFRESH_SECRET  = 'test_refresh_secret_at_least_32_chars__';
process.env.JWT_EXPIRES_IN      = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.AES_ENCRYPTION_KEY  = 'a'.repeat(64); // 32-byte hex key

jest.mock('../../database/connection', () => {
  const { Sequelize } = require('sequelize');
  const sequelize = new Sequelize('sqlite::memory:', { logging: false });
  return { sequelize };
});

const request = require('supertest');
const app = require('../../app');
const { sequelize } = require('../../database/connection');

// Load models after mocking connection
require('../../models');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('POST /api/v1/auth/register', () => {
  it('registers a new user and returns 201', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ full_name: 'Test User', email: 'test@example.com', password: 'Password1' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('test@example.com');
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('returns 409 on duplicate email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ full_name: 'Test User', email: 'test@example.com', password: 'Password1' });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 on invalid email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ full_name: 'Test', email: 'not-an-email', password: 'Password1' });

    expect(res.status).toBe(400);
  });

  it('returns 400 on weak password (no uppercase)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ full_name: 'Test', email: 'other@example.com', password: 'password1' });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/v1/auth/login', () => {
  beforeAll(async () => {
    // Register a user to test login against
    await request(app)
      .post('/api/v1/auth/register')
      .send({ full_name: 'Login User', email: 'login@example.com', password: 'Password1' });
  });

  it('returns 200 with tokens on valid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'login@example.com', password: 'Password1' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
    expect(res.body.data.user.email).toBe('login@example.com');
  });

  it('returns 401 on wrong password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'login@example.com', password: 'WrongPassword1' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns 401 on unknown email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@example.com', password: 'Password1' });

    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/auth/logout', () => {
  let accessToken;

  beforeAll(async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ full_name: 'Logout User', email: 'logout@example.com', password: 'Password1' });

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'logout@example.com', password: 'Password1' });

    accessToken = loginRes.body.data.accessToken;
  });

  it('returns 200 on valid logout', async () => {
    const res = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).post('/api/v1/auth/logout');
    expect(res.status).toBe(401);
  });
});
