/**
 * Review lesson visibility and gap-to-chapter mapping rules.
 */

import { REVIEW_CHAPTERS } from './concept.js';

/**
 * Determine whether the review lesson should be offered.
 * Never offered while a run is still in progress.
 * Offered after a run ends if the solution was needed OR after two runs in a row
 * without "Demonstrated Understanding".
 */
export function shouldOfferReviewLesson({ done, solutionRevealed, nonMasteryStreak }) {
  if (!done) return false;
  return Boolean(solutionRevealed) || Number(nonMasteryStreak) >= 2;
}

/**
 * Map the first missing checkpoint to the suggested starting chapter.
 * mids -> 0:12; updates -> 0:36; final_index or count -> 0:48.
 */
export function getSuggestedChapter(checkpoints = {}) {
  if (!checkpoints.mids) {
    return REVIEW_CHAPTERS[1]; // 0:12 Finding the middle
  }
  if (!checkpoints.updates) {
    return REVIEW_CHAPTERS[3]; // 0:36 Updating low and high
  }
  if (!checkpoints.final_index || !checkpoints.count) {
    return REVIEW_CHAPTERS[4]; // 0:48 When the search stops
  }
  return REVIEW_CHAPTERS[0]; // 0:00 Why the array must be sorted
}

export { REVIEW_CHAPTERS };
