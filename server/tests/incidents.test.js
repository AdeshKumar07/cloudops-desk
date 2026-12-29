import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import { connectDatabase } from '../config/db.js';

// Integration tests use a dedicated local database. Override TEST_MONGODB_URI for a local test instance.
const prefix = `test-${Date.now()}`;
let databaseReady = false;
let connectionError;
let createdId;
const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/cloudops-desk-test';

before(async () => {
  try {
    await connectDatabase(uri);
    databaseReady = true;
    await mongoose.connection.collection('incidents').deleteMany({ title: new RegExp(`^${prefix}`) });
  } catch (error) { connectionError = error; }
});

after(async () => {
  if (databaseReady) {
    await mongoose.connection.collection('incidents').deleteMany({ title: new RegExp(`^${prefix}`) });
    await mongoose.disconnect();
  }
});

const incident = (suffix, overrides = {}) => ({
  title: `${prefix} ${suffix}`,
  description: 'Integration test incident description.',
  severity: 'HIGH',
  category: 'Infrastructure',
  assignedTo: 'Test Engineer',
  affectedService: 'Test API',
  ...overrides
});

test('incident API supports validated CRUD, filters, search and pagination', async () => {
  if (connectionError) assert.fail(`Test MongoDB connection failed: ${connectionError.message}`);

  const create = await request(app).post('/api/incidents').send(incident('primary'));
  assert.equal(create.status, 201);
  createdId = create.body.data._id;
  assert.equal(create.body.data.status, 'OPEN');
  assert.equal(create.body.data.activityHistory[0].message, 'Incident reported');

  const byId = await request(app).get(`/api/incidents/${createdId}`);
  assert.equal(byId.status, 200);
  assert.equal(byId.body.data.title, `${prefix} primary`);

  const invalid = await request(app).post('/api/incidents').send({ ...incident('invalid'), severity: 'URGENT' });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.success, false);

  const badId = await request(app).get('/api/incidents/not-an-object-id');
  assert.equal(badId.status, 400);
  const missing = await request(app).get('/api/incidents/65f0a47d86f684e75e3f4b21');
  assert.equal(missing.status, 404);

  const update = await request(app).put(`/api/incidents/${createdId}`).send({ title: `${prefix} updated` });
  assert.equal(update.status, 200);
  assert.equal(update.body.data.activityHistory.at(-1).message, 'Incident details updated');

  const status = await request(app).patch(`/api/incidents/${createdId}/status`).send({ status: 'IN_PROGRESS' });
  assert.equal(status.status, 200);
  assert.equal(status.body.data.status, 'IN_PROGRESS');
  assert.match(status.body.data.activityHistory.at(-1).message, /Status changed/);

  await request(app).post('/api/incidents').send(incident('secondary', { severity: 'LOW', status: undefined }));
  const filtered = await request(app).get('/api/incidents').query({ search: prefix, severity: 'LOW', page: 1, limit: 1 });
  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.data.length, 1);
  assert.equal(filtered.body.pagination.total, 1);
  const paged = await request(app).get('/api/incidents').query({ search: prefix, page: 1, limit: 1 });
  assert.equal(paged.body.pagination.total, 2);
  assert.equal(paged.body.pagination.pages, 2);

  const stats = await request(app).get('/api/dashboard/stats');
  assert.equal(stats.status, 200);
  assert.ok(stats.body.data.total >= 2);

  const deleted = await request(app).delete(`/api/incidents/${createdId}`);
  assert.equal(deleted.status, 200);
  assert.equal((await request(app).get(`/api/incidents/${createdId}`)).status, 404);
});
