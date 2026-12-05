import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStore } from '../src/storage.js';
import { handleTutorRequest } from '../src/handlers/tutorHandler.js';
import { handleTeachRequest } from '../src/handlers/teachHandler.js';
import { evaluateTeachBack } from '../src/teachBack.js';
import { getSuggestedChapter, shouldOfferReviewLesson } from '../src/reviewLesson.js';

test('Teach-Back refuses unfinished run and enforces max 3 attempts without altering turn/hints/label', async () => {
  const store = createMemoryStore();
  const start = await handleTutorRequest({
    method: 'POST',
    body: { action: 'start', buddyId: 'bolt' },
    store,
  });
  const runId = start.body.runId;

  const unfinished = await handleTeachRequest({
    method: 'POST',
    body: { runId, text: 'Array must be sorted' },
    store,
  });
  assert.equal(unfinished.status, 409);

  // Finish run via Show Solution
  const finished = await handleTutorRequest({
    method: 'POST',
    body: { action: 'show_solution', runId, turn: 0 },
    store,
  });
  assert.equal(finished.body.view.done, true);
  assert.equal(finished.body.view.label, 'Getting Started');

  const mockTeachEval = async () => ({
    reply: 'Nice explanation!',
    followUpQuestion: 'What happens when low > high?',
    checklist: {
      sorted: true,
      mid_formula: true,
      discard_half: false,
      update_bounds: true,
      stop_condition: false,
    },
    suggestion: 'Explain why one half can be discarded.',
    fallback: false,
  });

  for (let i = 1; i <= 3; i += 1) {
    const res = await handleTeachRequest({
      method: 'POST',
      body: { runId, text: `Attempt ${i}: sorted array and mid` },
      store,
      evaluator: mockTeachEval,
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.teachResult.attemptsLeft, 3 - i);
    assert.equal(res.body.view.turn, 0);
    assert.equal(res.body.view.hintsUsed, 0);
    assert.equal(res.body.view.label, 'Getting Started');
  }

  const fourth = await handleTeachRequest({
    method: 'POST',
    body: { runId, text: 'Attempt 4' },
    store,
    evaluator: mockTeachEval,
  });
  assert.equal(fourth.status, 409);
});

test('Teach-Back falls back cleanly when AI fails', async () => {
  const res = await evaluateTeachBack({
    buddyId: 'orla',
    text: 'The array must be sorted. Find mid = floor((low + high) / 2) and discard half.',
    apiKey: 'fake-key',
    fetchImpl: async () => ({ ok: false, status: 500, text: async () => 'err' }),
  });

  assert.equal(res.fallback, true);
  assert.equal(res.checklist.sorted, true);
  assert.equal(res.checklist.mid_formula, true);
  assert.equal(res.checklist.discard_half, true);
  assert.equal(res.checklist.update_bounds, false);
  assert.match(res.suggestion, /low and high/i);
});

test('Review lesson visibility and gap-to-timestamp mapping', () => {
  assert.equal(
    shouldOfferReviewLesson({ done: false, solutionRevealed: true, nonMasteryStreak: 3 }),
    false
  );
  assert.equal(
    shouldOfferReviewLesson({ done: true, solutionRevealed: true, nonMasteryStreak: 1 }),
    true
  );
  assert.equal(
    shouldOfferReviewLesson({ done: true, solutionRevealed: false, nonMasteryStreak: 2 }),
    true
  );
  assert.equal(
    shouldOfferReviewLesson({ done: true, solutionRevealed: false, nonMasteryStreak: 1 }),
    false
  );

  assert.equal(
    getSuggestedChapter({ mids: false, updates: true, final_index: true, count: true }).timestamp,
    '0:12'
  );
  assert.equal(
    getSuggestedChapter({ mids: true, updates: false, final_index: true, count: true }).timestamp,
    '0:36'
  );
  assert.equal(
    getSuggestedChapter({ mids: true, updates: true, final_index: false, count: true }).timestamp,
    '0:48'
  );
  assert.equal(
    getSuggestedChapter({ mids: true, updates: true, final_index: true, count: false }).timestamp,
    '0:48'
  );
});
