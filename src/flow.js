/**
 * Pure tutoring flow rules enforced by application code, never by the AI model.
 */

import {
  BUDDIES,
  CHECKPOINT_DESCRIPTIONS,
  WORKED_SOLUTION,
} from './concept.js';

export const MAX_TURNS = 3;
export const MAX_HINTS_DEFAULT = 2;
export const MAX_HINTS_WITH_CLARIFICATION = 1;

export const NEUTRAL_CLARIFICATION =
  'Could you walk through your steps in a bit more detail—which indices and values do you check, and how does the range change?';

export const REDIRECT_MESSAGES = Object.freeze({
  empty: 'Please enter your Binary Search trace or a question about finding 31.',
  off_topic: "Let's stay focused on tracing Binary Search to find 31 in the given array.",
  injection: 'I can only help you trace this Binary Search problem. Share your steps for finding 31.',
});

/**
 * Create a fresh tutoring run state.
 * @param {string} [buddyId='bolt']
 */
export function createInitialRun(buddyId = 'bolt') {
  const validBuddy = BUDDIES[buddyId] ? buddyId : 'bolt';
  return {
    turn: 0,
    hintsUsed: 0,
    clarificationUsed: false,
    done: false,
    solutionRevealed: false,
    label: null,
    buddyId: validBuddy,
    checkpoints: {
      mids: false,
      updates: false,
      final_index: false,
      count: false,
    },
    messages: [],
    learnerHistory: [],
    previousHints: [],
    summary: null,
    solution: null,
    teachAttempts: 0,
  };
}

/**
 * Return the maximum number of hints allowed for the current run.
 * @param {object} run
 */
export function getMaxHints(run) {
  return run.clarificationUsed ? MAX_HINTS_WITH_CLARIFICATION : MAX_HINTS_DEFAULT;
}

/**
 * Check whether all four required checkpoints are satisfied.
 * @param {object} checkpoints
 */
export function allCheckpointsMet(checkpoints) {
  return Boolean(
    checkpoints &&
      checkpoints.mids &&
      checkpoints.updates &&
      checkpoints.final_index &&
      checkpoints.count
  );
}

/**
 * Build the evidence-based summary object for a finished run.
 * @param {object} run
 */
export function buildSummary(run) {
  const items = Object.entries(CHECKPOINT_DESCRIPTIONS).map(([key, description]) => ({
    key,
    description,
    met: Boolean(run.checkpoints[key]),
  }));

  const firstUnmet = items.find((item) => !item.met);
  let reason;
  if (run.label === 'Demonstrated Understanding') {
    reason = 'You traced all required Binary Search steps accurately before receiving any hints.';
  } else if (run.label === 'Developing') {
    reason = 'You reached the complete Binary Search trace with guidance from hints.';
  } else {
    const anyMet = items.some((item) => item.met);
    reason = anyMet
      ? 'The worked solution was needed to complete the trace.'
      : 'The worked solution was needed. No checkpoint was demonstrated in this run.';
  }

  let nextStep;
  if (!firstUnmet) {
    nextStep =
      'Try tracing Binary Search for an absent target (for example, 20) to see how low > high stops the loop.';
  } else if (firstUnmet.key === 'mids') {
    nextStep = 'Retrace the search on paper, writing down the middle indices and their values.';
  } else if (firstUnmet.key === 'updates') {
    nextStep =
      'Practice updating low = mid + 1 when the middle value is smaller, and high = mid - 1 when it is larger.';
  } else if (firstUnmet.key === 'final_index') {
    nextStep = 'Verify the zero-based index where array[mid] equals the target.';
  } else {
    nextStep = 'Count each middle element you inspect from start until the target is found.';
  }

  return {
    label: run.label,
    reason,
    checkpoints: items,
    nextStep,
  };
}

/**
 * Erase all raw learner text from the run state once the run ends.
 * @param {object} run
 */
export function eraseLearnerText(run) {
  run.learnerHistory = [];
  run.messages = run.messages.map((msg) =>
    msg.role === 'learner' ? { ...msg, text: '[erased]' } : msg
  );
}

function finishWithSolution(run) {
  run.done = true;
  run.solutionRevealed = true;
  run.label = 'Getting Started';
  run.solution = WORKED_SOLUTION;
  run.summary = buildSummary(run);
  run.messages.push({
    role: 'tutor',
    kind: 'solution',
    text: WORKED_SOLUTION,
    turn: run.turn,
  });
  eraseLearnerText(run);
}

/**
 * Reveal the worked solution immediately via the Show Solution button.
 * @param {object} run
 * @returns {{ ok: boolean, error?: string, status?: number, run?: object }}
 */
export function applyShowSolution(run) {
  if (run.done) {
    return { ok: false, status: 409, error: 'This run is already finished. Start a new run to try again.' };
  }
  const next = structuredClone(run);
  if (next.turn < MAX_TURNS) {
    next.turn += 1;
  }
  finishWithSolution(next);
  return { ok: true, run: next };
}

/**
 * Apply one learner turn to the run state.
 * @param {object} run
 * @param {object} params
 * @param {{ status: string, text: string }} params.screening
 * @param {object} [params.evaluation] - AI or fallback evaluation
 * @param {string} [params.hintText] - Guarded hint text to show if a hint is given
 * @param {boolean} [params.fallbackUsed=false]
 * @returns {{ ok: boolean, status?: number, error?: string, run?: object, hintNumber?: number }}
 */
export function applyTurn(run, { screening, evaluation, hintText, fallbackUsed = false }) {
  if (run.done) {
    return { ok: false, status: 409, error: 'This run is already finished. Start a new run to try again.' };
  }

  const next = structuredClone(run);
  next.turn += 1;

  const learnerDisplay = screening.status === 'empty' ? '(empty submission)' : screening.text;
  next.messages.push({
    role: 'learner',
    kind: 'submission',
    text: learnerDisplay,
    turn: next.turn,
  });

  // 1. Deterministic non-domain statuses: empty, off_topic, injection, solution_request
  if (screening.status === 'solution_request' || evaluation?.classification === 'solution_request') {
    finishWithSolution(next);
    return { ok: true, run: next };
  }

  const nonDomainType =
    screening.status === 'empty' ||
    screening.status === 'off_topic' ||
    screening.status === 'injection'
      ? screening.status
      : ['off_topic', 'injection'].includes(evaluation?.classification)
        ? evaluation.classification
        : null;

  if (nonDomainType) {
    if (next.turn >= MAX_TURNS) {
      finishWithSolution(next);
      return { ok: true, run: next };
    }
    next.messages.push({
      role: 'tutor',
      kind: 'redirect',
      text: REDIRECT_MESSAGES[nonDomainType] || REDIRECT_MESSAGES.off_topic,
      turn: next.turn,
    });
    return { ok: true, run: next };
  }

  // 2. On-topic submission: record in learnerHistory and update checkpoints
  next.learnerHistory.push(screening.text);

  const evalCheckpoints = evaluation?.checkpoints || {};
  next.checkpoints = {
    mids: Boolean(evalCheckpoints.mids),
    updates: Boolean(evalCheckpoints.updates),
    final_index: Boolean(evalCheckpoints.final_index),
    count: Boolean(evalCheckpoints.count),
  };

  // Code downgrades "correct" to "partial" unless all four checkpoints are true
  let classification = evaluation?.classification || 'incorrect';
  if (classification === 'correct' && !allCheckpointsMet(next.checkpoints)) {
    classification = 'partial';
  }

  // 3. Correct at any turn -> straight to summary
  if (classification === 'correct') {
    next.done = true;
    next.label = next.hintsUsed === 0 ? 'Demonstrated Understanding' : 'Developing';
    next.summary = buildSummary(next);
    next.messages.push({
      role: 'tutor',
      kind: 'complete',
      text: 'Great work! You traced every step of the Binary Search accurately.',
      turn: next.turn,
      fallback: fallbackUsed,
    });
    eraseLearnerText(next);
    return { ok: true, run: next };
  }

  // 4. Turn 3 not correct -> reveal worked solution and summary
  if (next.turn >= MAX_TURNS) {
    finishWithSolution(next);
    return { ok: true, run: next };
  }

  // 5. Turn 1 clarification (only if too vague to judge and not used yet)
  if (next.turn === 1 && classification === 'needs_clarification' && !next.clarificationUsed) {
    next.clarificationUsed = true;
    next.messages.push({
      role: 'tutor',
      kind: 'clarification',
      text: NEUTRAL_CLARIFICATION,
      turn: next.turn,
      fallback: fallbackUsed,
    });
    return { ok: true, run: next };
  }

  // 6. Otherwise give the next hint (max 2 hints, or 1 if clarification was used)
  const maxHints = getMaxHints(next);
  if (next.hintsUsed < maxHints) {
    next.hintsUsed += 1;
    const hintNumber = next.hintsUsed;
    const finalHint = hintText || 'Start with low = 0 and high = 8. Which middle index does floor((low + high) / 2) give?';
    next.previousHints.push(finalHint);
    next.messages.push({
      role: 'tutor',
      kind: 'hint',
      hintNumber,
      text: finalHint,
      turn: next.turn,
      fallback: fallbackUsed,
    });
    return { ok: true, run: next, hintNumber };
  }

  // Defensive fallback if hints exhausted before turn 3
  finishWithSolution(next);
  return { ok: true, run: next };
}
