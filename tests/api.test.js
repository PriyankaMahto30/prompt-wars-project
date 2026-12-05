import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStore, createSupabaseStore } from '../src/storage.js';
import { handleTutorRequest } from '../src/handlers/tutorHandler.js';

const mockEvaluator = async () => ({
  evaluation: {
    classification: 'incorrect',
    checkpoints: { mids: false, updates: false, final_index: false, count: false },
    misconception: 'Linear search',
    hint: 'Start with low = 0 and high = 8. What is mid?',
    next_step: 'Find mid',
  },
  hintText: 'Start with low = 0 and high = 8. What is mid?',
  fallbackUsed: false,
});

test('start run, submit turn, and restore open run via GET', async () => {
  const store = createMemoryStore();
  const start = await handleTutorRequest({
    method: 'POST',
    body: { action: 'start', buddyId: 'fern' },
    store,
  });
  assert.equal(start.status, 201);
  assert.equal(start.body.view.buddyId, 'fern');
  assert.equal(start.body.view.turn, 0);

  const runId = start.body.runId;
  const turn1 = await handleTutorRequest({
    method: 'POST',
    body: { runId, turn: 0, text: 'It checks 3, 8, 12 one by one' },
    store,
    evaluator: mockEvaluator,
  });
  assert.equal(turn1.status, 200);
  assert.equal(turn1.body.view.turn, 1);
  assert.equal(turn1.body.view.hintsUsed, 1);

  const restored = await handleTutorRequest({
    method: 'GET',
    query: { runId },
    store,
  });
  assert.equal(restored.status, 200);
  assert.equal(restored.body.view.turn, 1);
  assert.equal(restored.body.view.buddyId, 'fern');
});

test('double submission is rejected with 409 and counted once', async () => {
  const store = createMemoryStore();
  const start = await handleTutorRequest({
    method: 'POST',
    body: { action: 'start' },
    store,
  });
  const runId = start.body.runId;

  const first = await handleTutorRequest({
    method: 'POST',
    body: { runId, turn: 0, text: 'It checks 3, 8, 12' },
    store,
    evaluator: mockEvaluator,
  });
  assert.equal(first.status, 200);
  assert.equal(first.body.view.turn, 1);

  const duplicate = await handleTutorRequest({
    method: 'POST',
    body: { runId, turn: 0, text: 'It checks 3, 8, 12' },
    store,
    evaluator: mockEvaluator,
  });
  assert.equal(duplicate.status, 409);

  const record = await store.getRun(runId);
  assert.equal(record.turn, 1);
});

test('database failure returns 503 without counting the turn', async () => {
  const baseStore = createMemoryStore();
  const start = await handleTutorRequest({
    method: 'POST',
    body: { action: 'start' },
    store: baseStore,
  });
  const runId = start.body.runId;

  const failingStore = {
    ...baseStore,
    async updateRun() {
      throw new Error('DB connection lost');
    },
  };

  const res = await handleTutorRequest({
    method: 'POST',
    body: { runId, turn: 0, text: 'It checks 3, 8, 12' },
    store: failingStore,
    evaluator: mockEvaluator,
  });
  assert.equal(res.status, 503);

  const record = await baseStore.getRun(runId);
  assert.equal(record.turn, 0);
});

test('Supabase store sends sb_secret_ key in apikey header only and checks turn=eq', async () => {
  const calls = [];
  const mockFetch = async (url, opts) => {
    calls.push({ url, opts });
    return {
      ok: true,
      status: 200,
      json: async () => [{ id: 'abc', turn: 1 }],
    };
  };

  const supa = createSupabaseStore({
    url: 'https://example.supabase.co',
    secretKey: 'sb_secret_test_123',
    fetchImpl: mockFetch,
  });

  await supa.updateRun({
    id: 'abc',
    expectedTurn: 0,
    state: { turn: 1, done: false, label: null, teachAttempts: 0 },
    view: { turn: 1 },
  });

  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /id=eq\.abc&turn=eq\.0/);
  assert.equal(calls[0].opts.headers.apikey, 'sb_secret_test_123');
  assert.equal(calls[0].opts.headers.Authorization, undefined);
});
