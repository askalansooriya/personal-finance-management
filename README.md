# Personal Finance Management App

> BSc Final Year Research Project — Ashan Srimal Kalansooriya (28502)  
> NSBM Green University | BSc in Management Information Systems

A cross-platform mobile application for personal finance tracking, budgeting, and reporting.

---

## Project Structure

```
personal-finance-management/
├── backend/          # Node.js + Express REST API
└── mobile/           # React Native (Expo) mobile app
```

---

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env          # fill in your values
npm install
npm run db:seed               # seed default categories
npm run dev                   # starts on port 3000
```

**Required:** MySQL 8.0 running locally. Create the database:
```sql
CREATE DATABASE finance_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'finance_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON finance_app.* TO 'finance_user'@'localhost';
```

### 2. Mobile App

```bash
cd mobile
npm install
npx expo start          # scan QR with Expo Go app
```

Update `src/services/api/client.ts` with your backend URL:
- Android emulator: `http://10.0.2.2:3000/api/v1`
- iOS simulator: `http://localhost:3000/api/v1`
- Physical device: `http://<your-local-ip>:3000/api/v1`

---

## API Documentation

Base URL: `http://localhost:3000/api/v1`

| Module | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` |
| Users | `GET/PUT /users/me`, `DELETE /users/me`, `GET/PUT /users/me/settings` |
| Transactions | `GET/POST /transactions`, `GET/PUT/DELETE /transactions/:id` |
| Budgets | `GET/POST /budgets`, `GET/PUT/DELETE /budgets/:id`, `GET /budgets/summary` |
| Categories | `GET/POST /categories`, `PUT/DELETE /categories/:id` |
| Reports | `GET /reports/monthly-summary`, `/reports/category-breakdown`, `/reports/trend`, `/reports/savings-rate` |
| Notifications | `GET /notifications`, `PUT /notifications/:id/read`, `PUT /notifications/read-all` |

---

## Running Tests

```bash
# Backend unit + integration tests
cd backend && npm test

# With coverage report
cd backend && npm run test:coverage
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native (Expo), Redux Toolkit, React Hook Form + Zod |
| Backend | Node.js, Express, Sequelize ORM |
| Database | MySQL 8.0 |
| Auth | JWT (access + refresh tokens), bcrypt |
| Encryption | AES-256-GCM |
| CI/CD | GitHub Actions |

---

## Security

- Passwords hashed with bcrypt (12 rounds)
- JWT access tokens expire in 15 minutes; refresh tokens rotate on every use
- AES-256-GCM encryption for sensitive fields at rest
- Rate limiting on auth endpoints (5 req/min)
- Input validation on all API endpoints (Joi)
- Tokens stored in Expo SecureStore (device Keychain/Keystore)
