/**
 * Hint leak guard: ensures AI-generated hints do not reveal numbers
 * the learner has not written yet and do not repeat previous hints.
 */

import { PRACTICE_TARGET } from './concept.js';

const INITIAL_BOUNDS = ['0', '8'];
const FIRST_COMPARISON_NUMBERS = ['4', '23'];

/**
 * Extract all integer/numeric tokens from a string.
 * @param {string} text
 * @returns {string[]}
 */
export function extractNumbers(text) {
  if (typeof text !== 'string') return [];
  const matches = text.match(/\b\d+\b/g);
  return matches ? [...new Set(matches)] : [];
}

/**
 * Compute the set of numbers allowed in a hint for the given learner history and hint level.
 * @param {string[]} learnerHistory
 * @param {number} hintLevel - 1 for Hint 1, 2 for Hint 2
 * @returns {Set<string>}
 */
export function getAllowedNumbers(learnerHistory, hintLevel) {
  const allowed = new Set([String(PRACTICE_TARGET), ...INITIAL_BOUNDS]);

  if (hintLevel >= 2) {
    for (const n of FIRST_COMPARISON_NUMBERS) {
      allowed.add(n);
    }
  }

  for (const msg of learnerHistory) {
    for (const num of extractNumbers(msg)) {
      allowed.add(num);
    }
  }

  return allowed;
}

/**
 * Check if a hint introduces any disallowed numbers or repeats a previous hint.
 * Note: the divisor "2" in "floor((low + high) / 2)" is allowed only when written as "/ 2" or "/2".
 * @param {string} hintText
 * @param {object} context
 * @param {string[]} context.learnerHistory
 * @param {string[]} context.previousHints
 * @param {number} context.hintLevel
 * @returns {{ ok: boolean, leakedNumbers: string[], repeated: boolean }}
 */
export function checkHint(hintText, { learnerHistory = [], previousHints = [], hintLevel = 1 }) {
  const normalized = (hintText || '').trim();
  if (!normalized) {
    return { ok: false, leakedNumbers: [], repeated: false };
  }

  const repeated = previousHints.some(
    (prev) => prev.trim().toLowerCase() === normalized.toLowerCase()
  );

  // Strip "/ 2" or "/2" from formula mentions before checking numeric leaks
  const withoutDivisor = normalized.replace(/\/\s*2\b/g, '/ two');
  const numbersInHint = extractNumbers(withoutDivisor);
  const allowed = getAllowedNumbers(learnerHistory, hintLevel);

  const leakedNumbers = numbersInHint.filter((n) => !allowed.has(n));

  return {
    ok: !repeated && leakedNumbers.length === 0,
    leakedNumbers,
    repeated,
  };
}
