/**
 * Request handler for /api/tutor (GET to restore a run, POST to start/submit/show solution).
 */

import { randomUUID } from 'node:crypto';
import {
  applyShowSolution,
  applyTurn,
  createInitialRun,
  getMaxHints,
  MAX_TURNS,
} from '../flow.js';
import { screenInput } from '../screening.js';
import { evaluateTutorTurn } from '../aiClient.js';
import { getStore } from '../storage.js';

/**
 * Build the public UI view object from internal run state.
 * @param {object} run
 */
export function buildRunView(run) {
  return {
    turn: run.turn,
    maxTurns: MAX_TURNS,
    hintsUsed: run.hintsUsed,
    maxHints: getMaxHints(run),
    clarificationUsed: run.clarificationUsed,
    done: run.done,
    solutionRevealed: run.solutionRevealed,
    label: run.label,
    buddyId: run.buddyId,
    checkpoints: run.checkpoints,
    messages: run.messages,
    summary: run.summary,
    solution: run.solution,
    teachAttempts: run.teachAttempts || 0,
  };
}

/**
 * Handle GET /api/tutor?runId=<uuid> and POST /api/tutor.
 */
export async function handleTutorRequest({
  method,
  query = {},
  body = {},
  store = getStore(),
  evaluator = evaluateTutorTurn,
}) {
  if (method === 'GET') {
    const runId = typeof query.runId === 'string' ? query.runId.trim() : '';
    if (!runId) {
      return { status: 400, body: { error: 'Missing runId query parameter.' } };
    }
    try {
      const record = await store.getRun(runId);
      if (!record) {
        return { status: 404, body: { error: 'Run not found.' } };
      }
      return { status: 200, body: { runId: record.id, view: record.view } };
    } catch {
      return { status: 503, body: { error: 'Database error while loading run.' } };
    }
  }

  if (method !== 'POST') {
    return { status: 405, body: { error: 'Method not allowed.' } };
  }

  const action = body?.action || (body?.runId ? 'turn' : 'start');

  // 1. Start a new run
  if (action === 'start') {
    const id = randomUUID();
    const state = createInitialRun(body?.buddyId);
    const view = buildRunView(state);
    try {
      await store.createRun({ id, state, view });
      return { status: 201, body: { runId: id, view } };
    } catch {
      return { status: 503, body: { error: 'Database error while starting run.' } };
    }
  }

  // 2. Existing run actions require runId
  const runId = typeof body?.runId === 'string' ? body.runId.trim() : '';
  if (!runId) {
    return { status: 400, body: { error: 'Missing runId.' } };
  }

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
  if (currentRun.done) {
    return {
      status: 409,
      body: { error: 'This run is already finished. Start a new run to try again.' },
    };
  }

  if (typeof body.turn === 'number' && body.turn !== currentRun.turn) {
    return {
      status: 409,
      body: { error: 'Duplicate or out-of-sync turn submission.' },
    };
  }

  // 3. Show Solution action
  if (action === 'show_solution') {
    const res = applyShowSolution(currentRun);
    if (!res.ok) {
      return { status: res.status || 409, body: { error: res.error } };
    }
    const nextView = buildRunView(res.run);
    try {
      const updated = await store.updateRun({
        id: runId,
        expectedTurn: currentRun.turn,
        state: res.run,
        view: nextView,
      });
      if (!updated.ok) {
        return { status: 409, body: { error: 'Run state changed; please refresh.' } };
      }
      return { status: 200, body: { runId, view: nextView } };
    } catch {
      return { status: 503, body: { error: 'Database error while saving solution.' } };
    }
  }

  // 4. Learner turn submission
  const screening = screenInput(body?.text);
  let evaluation = null;
  let hintText = null;
  let fallbackUsed = false;

  if (screening.status === 'ok') {
    const nextHistory = [...currentRun.learnerHistory, screening.text];
    const aiResult = await evaluator({
      learnerHistory: nextHistory,
      turn: currentRun.turn + 1,
      hintsUsed: currentRun.hintsUsed,
      previousHints: currentRun.previousHints,
    });
    evaluation = aiResult.evaluation;
    hintText = aiResult.hintText;
    fallbackUsed = Boolean(aiResult.fallbackUsed);
  }

  const flowRes = applyTurn(currentRun, {
    screening,
    evaluation,
    hintText,
    fallbackUsed,
  });

  if (!flowRes.ok) {
    return { status: flowRes.status || 409, body: { error: flowRes.error } };
  }

  const nextView = buildRunView(flowRes.run);
  try {
    const updated = await store.updateRun({
      id: runId,
      expectedTurn: currentRun.turn,
      state: flowRes.run,
      view: nextView,
    });
    if (!updated.ok) {
      return {
        status: 409,
        body: { error: 'Duplicate submission ignored; turn already recorded.' },
      };
    }
    return { status: 200, body: { runId, view: nextView } };
  } catch {
    return {
      status: 503,
      body: { error: 'Database error while saving turn. Turn was not counted.' },
    };
  }
}
