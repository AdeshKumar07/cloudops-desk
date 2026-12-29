import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';

test('GET /api/health reports the API is healthy', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.match(response.body.message, /healthy/i);
});

test('unknown routes return a structured 404', async () => {
  const response = await request(app).get('/api/not-real');
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});
