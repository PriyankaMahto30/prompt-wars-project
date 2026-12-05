/**
 * Stateless request handler for /api/teach.
 * Allows up to 3 Teach-Back attempts on a finished run without altering
 * turns, hints, or the understanding label.
 */

import { BUDDIES, MAX_INPUT_LENGTH } from '../concept.js';
import { buildRunView } from './tutorHandler.js';
import { evaluateTeachBack, MAX_TEACH_ATTEMPTS } from '../teachBack.js';

export async function handleTeachRequest({
  method,
  body = {},
  evaluator = evaluateTeachBack,
}) {
  if (method !== 'POST') {
    return { status: 405, body: { error: 'Method not allowed.' } };
  }

  const runId = typeof body?.runId === 'string' ? body.runId.trim() : '';
  const currentRun = body?.run;
  if (!runId || !currentRun || typeof currentRun !== 'object') {
    return { status: 400, body: { error: 'Missing or invalid run state.' } };
  }

  const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!rawText) {
    return { status: 400, body: { error: 'Please type or dictate your explanation first.' } };
  }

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

  const text = rawText.slice(0, MAX_INPUT_LENGTH);
  const buddy = BUDDIES[currentRun.buddyId] || BUDDIES.bolt;
  const interests = Array.isArray(body?.interests)
    ? body.interests.filter((i) => typeof i === 'string').slice(0, 4)
    : [];
  const result = await evaluator({
    buddyId: buddy.id,
    text,
    interests,
    checkpoints: currentRun.checkpoints || {},
  });

  const nextRun = structuredClone(currentRun);
  nextRun.teachAttempts = attemptsUsed + 1;
  const nextView = buildRunView(nextRun);

  return {
    status: 200,
    body: {
      runId,
      run: nextRun,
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
