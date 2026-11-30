process.env.JWT_SECRET = 'test_secret';
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

test('requiring app does not connect to the DB', () => {
  expect(mongoose.connection.readyState).toBe(0);
});

test('GET /api/health', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body.status).toBe('OK');
});

test.each([
  '/api/transactions', '/api/budgets', '/api/goals', '/api/accounts', '/api/recurring',
  '/api/categories', '/api/rates', '/api/transactions/export',
])('GET %s without token -> 401', async (path) => {
  const res = await request(app).get(path);
  expect(res.status).toBe(401);
  expect(res.body.success).toBe(false);
});

test('security headers are set (helmet)', async () => {
  const res = await request(app).get('/api/health');
  expect(res.headers['x-content-type-options']).toBe('nosniff');
});
