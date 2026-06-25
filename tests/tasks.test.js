// tests/tasks.test.js

const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');
const Task = require('../models/Task');

// The valid API key from your .env — tests need it to pass authentication.
// In a real project you'd have a separate .env.test file.
const VALID_KEY = process.env.API_KEY;

// Helper: a request with the correct API key header already attached.
// This avoids repeating the header on every single test.
const authed = (method, url) =>
  request(app)[method](url).set('x-api-key', VALID_KEY);

// afterAll: runs once after all tests in this file finish.
// We close the Mongoose connection so Jest doesn't hang open.
afterAll(async () => {
  await mongoose.connection.close();
});

// beforeEach: runs before each individual test.
// Wipe the tasks collection so tests don't bleed into each other.
beforeEach(async () => {
  await Task.deleteMany({});
});

// ─── AUTH TESTS ───────────────────────────────────────────────────────────────

describe('Authentication', () => {
  test('returns 401 when no API key is provided', async () => {
    const res = await request(app).get('/api/v1/tasks');
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 403 when API key is wrong', async () => {
    const res = await request(app)
      .get('/api/v1/tasks')
      .set('x-api-key', 'totally-wrong-key');
    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty('error');
  });
});

// ─── GET /api/v1/tasks ────────────────────────────────────────────────────────

describe('GET /api/v1/tasks', () => {
  test('returns empty array when no tasks exist', async () => {
    const res = await authed('get', '/api/v1/tasks');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('returns all tasks', async () => {
    // Seed the database with two tasks before this test runs.
    await Task.create([{ title: 'Task A' }, { title: 'Task B' }]);

    const res = await authed('get', '/api/v1/tasks');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

// ─── POST /api/v1/tasks ───────────────────────────────────────────────────────

describe('POST /api/v1/tasks', () => {
  test('creates a task with valid title', async () => {
    const res = await authed('post', '/api/v1/tasks')
      .send({ title: 'Buy groceries' });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Buy groceries');
    expect(res.body.completed).toBe(false);     // schema default
    expect(res.body.priority).toBe('medium');   // schema default
  });

  test('creates a task with explicit priority', async () => {
    const res = await authed('post', '/api/v1/tasks')
      .send({ title: 'Urgent thing', priority: 'high' });

    expect(res.status).toBe(201);
    expect(res.body.priority).toBe('high');
  });

  test('returns 400 when title is missing', async () => {
    const res = await authed('post', '/api/v1/tasks')
      .send({ priority: 'low' }); // no title

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when title is empty string', async () => {
    const res = await authed('post', '/api/v1/tasks')
      .send({ title: '   ' }); // whitespace only

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when priority is invalid enum value', async () => {
    const res = await authed('post', '/api/v1/tasks')
      .send({ title: 'Test', priority: 'urgent' }); // not in enum

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

// ─── GET /api/v1/tasks/:id ────────────────────────────────────────────────────

describe('GET /api/v1/tasks/:id', () => {
  test('returns a task by id', async () => {
    const created = await Task.create({ title: 'Find me' });

    const res = await authed('get', `/api/v1/tasks/${created._id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Find me');
  });

  test('returns 404 for a valid id that does not exist', async () => {
    // A valid ObjectId format that points to nothing
    const fakeId = new mongoose.Types.ObjectId();
    const res = await authed('get', `/api/v1/tasks/${fakeId}`);
    expect(res.status).toBe(404);
  });

  test('returns 400 for a malformed id', async () => {
    const res = await authed('get', '/api/v1/tasks/not-an-objectid');
    expect(res.status).toBe(400);
  });
});

// ─── PUT /api/v1/tasks/:id ────────────────────────────────────────────────────

describe('PUT /api/v1/tasks/:id', () => {
  test('updates task title', async () => {
    const task = await Task.create({ title: 'Old title' });
    const res = await authed('put', `/api/v1/tasks/${task._id}`)
      .send({ title: 'New title' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('New title');
  });

  test('marks task as completed', async () => {
    const task = await Task.create({ title: 'Finish me' });
    const res = await authed('put', `/api/v1/tasks/${task._id}`)
      .send({ completed: true });
    expect(res.status).toBe(200);
    expect(res.body.completed).toBe(true);
  });

  test('returns 400 when body is empty', async () => {
    const task = await Task.create({ title: 'Something' });
    const res = await authed('put', `/api/v1/tasks/${task._id}`)
      .send({});
    expect(res.status).toBe(400);
  });

  test('returns 404 for non-existent task', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await authed('put', `/api/v1/tasks/${fakeId}`)
      .send({ title: 'Ghost update' });
    expect(res.status).toBe(404);
  });

  // NEW: 401 test added here
  test('returns 401 when no API key is provided', async () => {
    const task = await Task.create({ title: 'Test task' });
    const res = await request(app)
      .put(`/api/v1/tasks/${task._id}`)
      .send({ title: 'New title' });
    expect(res.status).toBe(401);
  });
});

// ─── PATCH /api/v1/tasks/:id/complete ────────────────────────────────────────

describe('PATCH /api/v1/tasks/:id/complete', () => {
  // FIXED: added the missing request line
  test('marks task as completed', async () => {
    const task = await Task.create({ title: 'Finish me' });
    const res = await authed('patch', `/api/v1/tasks/${task._id}/complete`);
    expect(res.status).toBe(200);
    expect(res.body.completed).toBe(true);
  });

  test('returns 404 for non-existent task', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await authed('patch', `/api/v1/tasks/${fakeId}/complete`);
    expect(res.status).toBe(404);
  });

  test('returns 401 when no API key is provided', async () => {
    const task = await Task.create({ title: 'Test task' });
    const res = await request(app)
      .patch(`/api/v1/tasks/${task._id}/complete`);
    expect(res.status).toBe(401);
  });
});

// ─── DELETE /api/v1/tasks/:id ─────────────────────────────────────────────────

describe('DELETE /api/v1/tasks/:id', () => {
  test('deletes an existing task', async () => {
    const task = await Task.create({ title: 'Delete me' });

    const res = await authed('delete', `/api/v1/tasks/${task._id}`);
    expect(res.status).toBe(204);

    // Confirm it's actually gone from the database
    const gone = await Task.findById(task._id);
    expect(gone).toBeNull();
  });

  test('returns 404 when task does not exist', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await authed('delete', `/api/v1/tasks/${fakeId}`);
    expect(res.status).toBe(404);
  });
});

// ─── GET /api/v1/tasks/stats ──────────────────────────────────────────────────

describe('GET /api/v1/tasks/stats', () => {
  test('returns correct counts', async () => {
    await Task.create([
      { title: 'A', completed: true,  priority: 'high' },
      { title: 'B', completed: false, priority: 'low' },
      { title: 'C', completed: false, priority: 'medium' },
    ]);

    const res = await authed('get', '/api/v1/tasks/stats');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.completed).toBe(1);
    expect(res.body.incomplete).toBe(2);
    expect(res.body.byPriority.high).toBe(1);
    expect(res.body.byPriority.low).toBe(1);
    expect(res.body.byPriority.medium).toBe(1);
  });
});