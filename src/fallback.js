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
 * Answer conceptual Binary Search questions using only Concept Card facts,
 * without revealing the practice problem's unmentioned trace numbers.
 */
function answerConceptualQuestion(latestMessage) {
  const q = (latestMessage || '').toLowerCase().trim();
  const looksLikeQuestion =
    q.includes('?') || /^(what|how|why|when|which|explain|can you)\b/i.test(q);
  if (!looksLikeQuestion) return null;

  if (/\b(mid|middle|floor|formula|calculate|index)\b/.test(q)) {
    return 'To find the middle index, use mid = floor((low + high) / 2) — add low and high, divide by 2, and round down. Using low = 0 and high = 8, what first mid index do you get?';
  }
  if (/\b(low|high|update|change|move|shift|smaller|greater|discard|half)\b/.test(q)) {
    return 'Compare array[mid] with the target: if array[mid] is smaller than the target, set low = mid + 1; if array[mid] is greater, set high = mid - 1. Each step discards about half the range. Try applying that to our array!';
  }
  if (/\b(sort|sorted|ascending|order)\b/.test(q)) {
    return 'Binary Search requires an ascending sorted array of distinct elements so that comparing array[mid] with the target tells you which half can be safely discarded. Now try tracing 31 from low = 0 and high = 8.';
  }
  if (/\b(stop|end|absent|not found|not present|loop|while)\b/.test(q)) {
    return 'The search repeats while low <= high. It stops when array[mid] equals the target (found), or if low > high (target is absent). Now try tracing 31 step by step!';
  }
  if (/\b(complexity|time|space|big o|o\()\b/.test(q)) {
    return 'Binary Search runs in O(log n) time because each iteration halves the range, and uses O(1) iterative auxiliary space. Ready to trace 31 in the array?';
  }
  if (/\b(binary search|how does it work|what is it)\b/.test(q)) {
    return 'Binary Search starts with low = 0 and high = last index, computes mid = floor((low + high) / 2), and compares array[mid] with the target: if equal, found; if smaller, low = mid + 1; if greater, high = mid - 1. Try tracing 31!';
  }
  return null;
}

/**
 * Evaluate learner history using deterministic keyword/number rules
 * when the AI provider is unavailable.
 * @param {string[]} learnerHistory
 * @param {number} hintLevel
 */
export function evaluateWithFallback(learnerHistory, hintLevel = 1) {
  const combined = learnerHistory.join(' ').toLowerCase();
  const latest = learnerHistory[learnerHistory.length - 1] || '';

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

  const questionAnswer = !allMet ? answerConceptualQuestion(latest) : null;

  let classification = 'incorrect';
  if (allMet) {
    classification = 'correct';
  } else if (anyMet) {
    classification = 'partial';
  } else if (
    !questionAnswer &&
    learnerHistory.length === 1 &&
    combined.trim().split(/\s+/).length <= 4
  ) {
    classification = 'needs_clarification';
  }

  return {
    classification,
    checkpoints,
    misconception: allMet ? '' : 'Missing or incomplete Binary Search trace details.',
    hint: questionAnswer || getSafetyHint(hintLevel),
    next_step: 'Retrace the search step by step.',
    fallback: true,
  };
}
