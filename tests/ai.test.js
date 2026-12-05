import test from 'node:test';
import assert from 'node:assert/strict';
import { checkHint } from '../src/hintGuard.js';
import { evaluateTutorTurn, validateTutorOutput } from '../src/aiClient.js';

function mockGeminiResponse(payload, status = 200) {
  return async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({
      candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }],
    }),
    text: async () => JSON.stringify(payload),
  });
}

test('hintGuard blocks leaked numbers on Hint 1 and allows target/bounds', () => {
  const okHint = checkHint('Start with low = 0 and high = 8. Compare the middle with 31.', {
    learnerHistory: ['It checks 3, 8, 12'],
    previousHints: [],
    hintLevel: 1,
  });
  assert.equal(okHint.ok, true);

  const leakedHint1 = checkHint('Try index 4 which has value 23.', {
    learnerHistory: ['It checks 3, 8, 12'],
    previousHints: [],
    hintLevel: 1,
  });
  assert.equal(leakedHint1.ok, false);
  assert.deepEqual(leakedHint1.leakedNumbers, ['4', '23']);

  // On Hint 2, 4 and 23 are allowed, but 5, 6, 38 are still blocked unless learner wrote them
  const okHint2 = checkHint('Since index 4 has 23 and 23 < 31, update low.', {
    learnerHistory: ['mid is 4'],
    previousHints: ['hint 1'],
    hintLevel: 2,
  });
  assert.equal(okHint2.ok, true);

  const leakedHint2 = checkHint('Now check index 6 which is 38.', {
    learnerHistory: ['mid is 4'],
    previousHints: ['hint 1'],
    hintLevel: 2,
  });
  assert.equal(leakedHint2.ok, false);
  assert.deepEqual(leakedHint2.leakedNumbers, ['6', '38']);
});

test('hintGuard blocks repeated hints', () => {
  const res = checkHint('Check the middle index.', {
    learnerHistory: [],
    previousHints: ['Check the middle index.'],
    hintLevel: 2,
  });
  assert.equal(res.ok, false);
  assert.equal(res.repeated, true);
});

test('leaking hint triggers one regeneration, then uses safety hint if still leaking', async () => {
  let calls = 0;
  const fetchBothLeak = async () => {
    calls += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    classification: 'incorrect',
                    checkpoints: { mids: false, updates: false, final_index: false, count: false },
                    misconception: 'Linear search',
                    hint: 'Look at index 5 where 31 is.',
                    next_step: 'Try mid',
                  }),
                },
              ],
            },
          },
        ],
      }),
    };
  };

  const res = await evaluateTutorTurn({
    learnerHistory: ['I check 3, 8, 12'],
    turn: 1,
    hintsUsed: 0,
    previousHints: [],
    apiKey: 'fake-key',
    fetchImpl: fetchBothLeak,
  });

  assert.equal(calls, 2);
  assert.equal(res.fallbackUsed, true);
  assert.doesNotMatch(res.hintText, /\b5\b/);
});

test('leaking hint succeeds when regeneration fixes the leak', async () => {
  let calls = 0;
  const fetchRegenOk = async () => {
    calls += 1;
    const hint =
      calls === 1
        ? 'The first middle is index 4 with 23.'
        : 'Start with low = 0 and high = 8. What is floor((low + high) / 2)?';
    return {
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    classification: 'incorrect',
                    checkpoints: { mids: false, updates: false, final_index: false, count: false },
                    misconception: 'Guessing',
                    hint,
                    next_step: 'Try mid',
                  }),
                },
              ],
            },
          },
        ],
      }),
    };
  };

  const res = await evaluateTutorTurn({
    learnerHistory: ['It checks 3, 8'],
    turn: 1,
    hintsUsed: 0,
    previousHints: [],
    apiKey: 'fake-key',
    fetchImpl: fetchRegenOk,
  });

  assert.equal(calls, 2);
  assert.equal(res.fallbackUsed, false);
  assert.match(res.hintText, /floor\(\(low \+ high\) \/ 2\)/);
});

test('malformed AI output falls back cleanly', async () => {
  assert.throws(() => validateTutorOutput({ classification: 'unknown' }));

  const res = await evaluateTutorTurn({
    learnerHistory: ['It checks 3, 8, 12, 17 one by one'],
    turn: 1,
    hintsUsed: 0,
    previousHints: [],
    apiKey: 'fake-key',
    fetchImpl: mockGeminiResponse({ bad: 'schema' }),
  });

  assert.equal(res.fallbackUsed, true);
  assert.equal(res.evaluation.classification, 'incorrect');
  assert.ok(res.hintText.length > 0);
});

test('provider failure falls back cleanly', async () => {
  const res = await evaluateTutorTurn({
    learnerHistory: ['It checks 3, 8, 12'],
    turn: 1,
    hintsUsed: 0,
    previousHints: [],
    apiKey: 'fake-key',
    fetchImpl: mockGeminiResponse({ error: 'rate limit' }, 429),
  });

  assert.equal(res.fallbackUsed, true);
  assert.ok(res.hintText.length > 0);
});

test('conceptual questions are answered from the Concept Card in fallback mode', async () => {
  const midQ = await evaluateTutorTurn({
    learnerHistory: ['how do I calculate mid?'],
    turn: 1,
    hintsUsed: 0,
    previousHints: [],
    apiKey: 'fake-key',
    fetchImpl: mockGeminiResponse({ error: 'offline' }, 500),
  });
  assert.match(midQ.hintText, /floor\(\(low \+ high\) \/ 2\)/);

  const sortQ = await evaluateTutorTurn({
    learnerHistory: ['why must the array be sorted?'],
    turn: 1,
    hintsUsed: 0,
    previousHints: [],
    apiKey: 'fake-key',
    fetchImpl: mockGeminiResponse({ error: 'offline' }, 500),
  });
  assert.match(sortQ.hintText, /ascending sorted array/i);
});
