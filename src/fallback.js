/**
 * Rule-based fallback used ONLY when the AI provider fails or when a hint
 * fails the leak guard after regeneration.
 */

const SAFETY_HINTS = {
  1: 'Start with the whole index range (low = 0, high = 8). Which middle index does floor((low + high) / 2) give, and how does the value there compare with 31?',
  2: 'After comparing the first middle value (23 at index 4) with 31, which half of the array can you discard, and what is the new low or high bound?',
};

/**
 * Return a safe built-in hint for the given hint level (1 or 2).
 * @param {number} hintLevel
 * @param {string[]} [previousHints=[]]
 * @returns {string}
 */
export function getSafetyHint(hintLevel, previousHints = []) {
  const candidate = SAFETY_HINTS[hintLevel] || SAFETY_HINTS[2];
  if (previousHints.includes(candidate)) {
    return 'Check each middle index step by step, update low or high after each comparison, and count how many middle elements you inspect.';
  }
  return candidate;
}

/**
 * Evaluate learner history using deterministic keyword/number rules
 * when the AI provider is unavailable.
 * @param {string[]} learnerHistory
 * @param {number} hintLevel
 */
export function evaluateWithFallback(learnerHistory, hintLevel = 1) {
  const combined = learnerHistory.join(' ').toLowerCase();

  const hasMids =
    (/\b4\b/.test(combined) && /\b23\b/.test(combined)) &&
    (/\b6\b/.test(combined) && /\b38\b/.test(combined)) &&
    (/\b5\b/.test(combined) && /\b31\b/.test(combined));

  const hasUpdates =
    /(low\s*(=|is|becomes|to)\s*5|5\s*to\s*8)/.test(combined) &&
    /(high\s*(=|is|becomes|to)\s*5|5\s*to\s*5)/.test(combined);

  const hasFinalIndex =
    /(final\s*(index)?\s*(=|is|at)?\s*5|index\s*5|found\s*(at|on)?\s*(index\s*)?5)/.test(combined);

  const hasCount =
    /(3\s*(middle|mids|elements|checks|iterations|steps)|inspected\s*3|three\s*(middle|elements|checks|iterations|steps))/.test(
      combined
    );

  const checkpoints = {
    mids: hasMids,
    updates: hasUpdates,
    final_index: hasFinalIndex,
    count: hasCount,
  };

  const allMet = hasMids && hasUpdates && hasFinalIndex && hasCount;
  const anyMet = hasMids || hasUpdates || hasFinalIndex || hasCount;

  let classification = 'incorrect';
  if (allMet) {
    classification = 'correct';
  } else if (anyMet) {
    classification = 'partial';
  } else if (learnerHistory.length === 1 && combined.trim().split(/\s+/).length <= 4) {
    classification = 'needs_clarification';
  }

  return {
    classification,
    checkpoints,
    misconception: allMet ? '' : 'Missing or incomplete Binary Search trace details.',
    hint: getSafetyHint(hintLevel),
    next_step: 'Retrace the search step by step.',
    fallback: true,
  };
}
