/**
 * Concept Card, practice problem, private reference answer, and study buddies.
 * This is the single source of truth for all learning content.
 */

export const PRACTICE_ARRAY = Object.freeze([3, 8, 12, 17, 23, 31, 38, 42, 56]);
export const PRACTICE_TARGET = 31;
export const MAX_INPUT_LENGTH = 1500;

export const CONCEPT_CARD = `Binary Search finds an element in an ascending sorted array of distinct elements, using zero-based indexing.
1. low = first index, high = last index.
2. mid = floor((low + high) / 2).
3. If array[mid] equals the target, it is found. If smaller, low = mid + 1. If greater, high = mid - 1.
4. Repeat while low <= high. If low > high, the target is absent.
Each iteration discards about half the range. Time O(log n); iterative auxiliary space O(1).`;

export const PRIVATE_REFERENCE_ANSWER = `Practice problem: array [3, 8, 12, 17, 23, 31, 38, 42, 56], target 31.
| Iteration | low | high | mid | value | decision |
| 1 | 0 | 8 | 4 | 23 | 31 is greater, low = 5 |
| 2 | 5 | 8 | 6 | 38 | 31 is smaller, high = 5 |
| 3 | 5 | 5 | 5 | 31 | found |
Final index: 5; 3 middle elements inspected.`;

export const WORKED_SOLUTION = `Worked solution for finding 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]:
- Start with low = 0 and high = 8.
- Iteration 1: mid = floor((0 + 8) / 2) = 4, array[4] = 23. Since 23 < 31, set low = 5 (high stays 8).
- Iteration 2: mid = floor((5 + 8) / 2) = 6, array[6] = 38. Since 38 > 31, set high = 5 (low stays 5).
- Iteration 3: mid = floor((5 + 5) / 2) = 5, array[5] = 31. Found!
Final index: 5. Total middle elements inspected: 3.`;

export const CHECKPOINT_DESCRIPTIONS = Object.freeze({
  mids: 'the middle indices and their values',
  updates: 'how low and high change after each comparison',
  final_index: 'the final index of the target',
  count: 'the number of middle elements inspected',
});

export const BUDDIES = Object.freeze({
  bolt: {
    id: 'bolt',
    name: 'Bolt',
    title: 'Bolt the robot',
    emoji: '🤖',
    persona: 'curious and precise, likes things step by step',
  },
  fern: {
    id: 'fern',
    name: 'Fern',
    title: 'Fern the fox',
    emoji: '🦊',
    persona: 'quick and inquisitive, likes asking why',
  },
  pip: {
    id: 'pip',
    name: 'Pip',
    title: 'Pip the penguin',
    emoji: '🐧',
    persona: 'gentle and patient, thinks carefully',
  },
  byte: {
    id: 'byte',
    name: 'Byte',
    title: 'Byte the arcade buddy',
    emoji: '🎮',
    persona: 'playful, treats each step like a game level',
  },
  orla: {
    id: 'orla',
    name: 'Orla',
    title: 'Orla the wizard owl',
    emoji: '🦉✨',
    persona: 'eager apprentice of magic who loves a good explanation',
  },
});

export const REVIEW_CHAPTERS = Object.freeze([
  {
    timestamp: '0:00',
    seconds: 0,
    title: 'Why the array must be sorted',
    caption:
      'Binary Search works on a collection sorted in ascending order. Instead of checking every element, it keeps halving the search range.',
  },
  {
    timestamp: '0:12',
    seconds: 12,
    title: 'Finding the middle',
    caption:
      'Start with low at the first index and high at the last index. Then mid = floor((low + high) / 2).',
  },
  {
    timestamp: '0:24',
    seconds: 24,
    title: 'Comparing and discarding',
    caption:
      'Compare array[mid] with the target. If equal, you have found it. Otherwise one half can be discarded.',
  },
  {
    timestamp: '0:36',
    seconds: 36,
    title: 'Updating low and high',
    caption:
      'Middle smaller than the target: low = mid + 1. Middle greater than the target: high = mid - 1.',
  },
  {
    timestamp: '0:48',
    seconds: 48,
    title: 'When the search stops',
    caption:
      'Repeat while low <= high. Stop when the target is found. If low becomes greater than high, it is not present.',
  },
]);
