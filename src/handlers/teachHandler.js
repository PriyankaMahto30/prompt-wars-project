/**
 * Request handler for /api/teach.
 * Allows up to 3 Teach-Back attempts on a finished run without altering
 * turns, hints, or the understanding label.
 */

import { BUDDIES, MAX_INPUT_LENGTH } from '../concept.js';
import { getStore } from '../storage.js';
import { buildRunView } from './tutorHandler.js';
import { evaluateTeachBack, MAX_TEACH_ATTEMPTS } from '../teachBack.js';

export async function handleTeachRequest({
  method,
  body = {},
  store = getStore(),
  evaluator = evaluateTeachBack,
}) {
  if (method !== 'POST') {
    return { status: 405, body: { error: 'Method not allowed.' } };
  }

  const runId = typeof body?.runId === 'string' ? body.runId.trim() : '';
  if (!runId) {
    return { status: 400, body: { error: 'Missing runId.' } };
  }

  const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!rawText) {
    return { status: 400, body: { error: 'Please type or dictate your explanation first.' } };
  }

  const text = rawText.slice(0, MAX_INPUT_LENGTH);

  let record;
  try {
    record = await store.getRun(runId);
  } catch {
    return { status: 503, body: { error: 'Database error while loading run.' } };
  }

  if (!record) {
    return { status: 404, body: { error: 'Run not found.' } };
  }

  const currentRun = record.state;
  if (!currentRun.done) {
    return {
      status: 409,
      body: { error: 'Finish the tutoring run before teaching your study buddy.' },
    };
  }

  const attemptsUsed = currentRun.teachAttempts || 0;
  if (attemptsUsed >= MAX_TEACH_ATTEMPTS) {
    return {
      status: 409,
      body: { error: 'Maximum of 3 Teach-Back attempts reached for this run.' },
    };
  }

  const buddy = BUDDIES[currentRun.buddyId] || BUDDIES.bolt;
  const result = await evaluator({ buddyId: buddy.id, text });

  const nextRun = structuredClone(currentRun);
  nextRun.teachAttempts = attemptsUsed + 1;
  const nextView = buildRunView(nextRun);

  try {
    const updated = await store.updateRun({
      id: runId,
      expectedTurn: currentRun.turn,
      state: nextRun,
      view: nextView,
    });
    if (!updated.ok) {
      return { status: 409, body: { error: 'Could not save Teach-Back attempt.' } };
    }
  } catch {
    return { status: 503, body: { error: 'Database error while saving Teach-Back attempt.' } };
  }

  return {
    status: 200,
    body: {
      runId,
      view: nextView,
      teachResult: {
        buddy: {
          id: buddy.id,
          title: buddy.title,
          emoji: buddy.emoji,
        },
        ...result,
        attemptsLeft: MAX_TEACH_ATTEMPTS - nextRun.teachAttempts,
      },
    },
  };
}
