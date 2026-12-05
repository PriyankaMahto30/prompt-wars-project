import test from 'node:test';
import assert from 'node:assert/strict';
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

test('start run and submit turn using stateless browser-stored run state', async () => {
  const start = await handleTutorRequest({
    method: 'POST',
    body: { action: 'start', buddyId: 'fern' },
  });
  assert.equal(start.status, 201);
  assert.equal(start.body.view.buddyId, 'fern');
  assert.equal(start.body.view.turn, 0);

  const { runId, run } = start.body;
  const turn1 = await handleTutorRequest({
    method: 'POST',
    body: { runId, run, turn: 0, text: 'It checks 3, 8, 12 one by one' },
    evaluator: mockEvaluator,
  });
  assert.equal(turn1.status, 200);
  assert.equal(turn1.body.view.turn, 1);
  assert.equal(turn1.body.run.turn, 1);
  assert.equal(turn1.body.view.hintsUsed, 1);
});

test('stale turn submission is rejected with 409', async () => {
  const start = await handleTutorRequest({
    method: 'POST',
    body: { action: 'start' },
  });
  const { runId, run } = start.body;

  const first = await handleTutorRequest({
    method: 'POST',
    body: { runId, run, turn: 0, text: 'It checks 3, 8, 12' },
    evaluator: mockEvaluator,
  });
  assert.equal(first.status, 200);
  assert.equal(first.body.run.turn, 1);

  const duplicate = await handleTutorRequest({
    method: 'POST',
    body: { runId, run: first.body.run, turn: 0, text: 'It checks 3, 8, 12' },
    evaluator: mockEvaluator,
  });
  assert.equal(duplicate.status, 409);
});

test('finished run refuses further turns with 409', async () => {
  const start = await handleTutorRequest({
    method: 'POST',
    body: { action: 'start' },
  });
  const { runId, run } = start.body;

  const finished = await handleTutorRequest({
    method: 'POST',
    body: { action: 'show_solution', runId, run, turn: 0 },
  });
  assert.equal(finished.status, 200);
  assert.equal(finished.body.run.done, true);

  const after = await handleTutorRequest({
    method: 'POST',
    body: { runId, run: finished.body.run, turn: 0, text: 'hello' },
  });
  assert.equal(after.status, 409);
});
