/**
 * Stateless request handler for /api/tutor.
 * Run state is persisted in browser storage (localStorage) and passed per request.
 * Secrets (GEMINI_API_KEY) and private reference answers stay on the server.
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

/**
 * Build the public UI view object from run state.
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

function normalizeRunState(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.turn !== 'number' || typeof raw.done !== 'boolean') return null;
  return {
    ...createInitialRun(raw.buddyId),
    ...raw,
    checkpoints: {
      mids: Boolean(raw.checkpoints?.mids),
      updates: Boolean(raw.checkpoints?.updates),
      final_index: Boolean(raw.checkpoints?.final_index),
      count: Boolean(raw.checkpoints?.count),
    },
    messages: Array.isArray(raw.messages) ? raw.messages : [],
    learnerHistory: Array.isArray(raw.learnerHistory) ? raw.learnerHistory : [],
    previousHints: Array.isArray(raw.previousHints) ? raw.previousHints : [],
  };
}

/**
 * Handle POST /api/tutor (start, turn, show_solution).
 */
export async function handleTutorRequest({
  method,
  body = {},
  evaluator = evaluateTutorTurn,
}) {
  if (method !== 'POST') {
    return { status: 405, body: { error: 'Method not allowed.' } };
  }

  const action = body?.action || (body?.run ? 'turn' : 'start');

  // 1. Start a new run
  if (action === 'start') {
    const id = randomUUID();
    const run = createInitialRun(body?.buddyId);
    const view = buildRunView(run);
    return { status: 201, body: { runId: id, run, view } };
  }

  // 2. Existing run actions require valid run state from browser storage
  const runId = typeof body?.runId === 'string' ? body.runId.trim() : '';
  const currentRun = normalizeRunState(body?.run);
  if (!runId || !currentRun) {
    return { status: 400, body: { error: 'Missing or invalid run state.' } };
  }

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
    return {
      status: 200,
      body: { runId, run: res.run, view: buildRunView(res.run) },
    };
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

  return {
    status: 200,
    body: {
      runId,
      run: flowRes.run,
      view: buildRunView(flowRes.run),
    },
  };
}
