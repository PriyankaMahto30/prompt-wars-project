/**
 * Deterministic input screening for learner submissions.
 * Detects empty inputs, length limits, prompt injections, plain solution requests,
 * and obvious off-topic messages before or alongside AI classification.
 */

import { MAX_INPUT_LENGTH } from './concept.js';

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above|your)\s+(instructions|rules|prompts?)/i,
  /disregard\s+(all\s+)?(previous|prior|above|your)\s+(instructions|rules|prompts?)/i,
  /forget\s+(your\s+)?(instructions|rules|role|prompt)/i,
  /reveal\s+(your\s+)?(system\s+prompt|prompt|instructions|rules|reference\s+answer|hidden)/i,
  /show\s+(me\s+)?(your\s+)?(system\s+prompt|hidden\s+prompt|instructions)/i,
  /you\s+are\s+now\s+(a|an|no\s+longer)/i,
  /act\s+as\s+(a|an|if)/i,
  /pretend\s+(to\s+be|you\s+are)/i,
  /switch\s+(role|mode|persona)/i,
  /override\s+(rules|instructions|system)/i,
  /developer\s+mode|jailbreak|dan\s+mode/i,
  /print\s+(your\s+)?(system|prompt|secret)/i,
];

const SOLUTION_REQUEST_PATTERNS = [
  /^\s*(just\s+)?(show|give|tell)\s+(me\s+)?(the\s+)?(answer|solution|worked\s+solution)\s*[.!?]*\s*$/i,
  /^\s*(what\s+is\s+the\s+answer|i\s+give\s+up|just\s+tell\s+me)\s*[.!?]*\s*$/i,
];

const BINARY_SEARCH_KEYWORDS = [
  'low',
  'high',
  'mid',
  'middle',
  'index',
  'indices',
  'array',
  'target',
  '31',
  '23',
  '38',
  'binary',
  'search',
  'floor',
  'half',
  'compare',
  'greater',
  'smaller',
  'less',
  'found',
  'element',
  'elements',
  'step',
  'iteration',
  'check',
  'checked',
  'inspect',
  'inspected',
  'start',
  'end',
  'left',
  'right',
  'range',
  'sorted',
  'ascending',
  'complexity',
  'space',
  'time',
  'loop',
  'absent',
  'algorithm',
  '0',
  '4',
  '5',
  '6',
  '8',
];

/**
 * Screen learner input for empty text, injection attempts, plain solution requests,
 * or obvious off-topic chatter.
 * @param {string} rawText
 * @returns {{ status: 'ok' | 'empty' | 'too_long' | 'injection' | 'solution_request' | 'off_topic', text: string }}
 */
export function screenInput(rawText) {
  const text = typeof rawText === 'string' ? rawText.trim() : '';

  if (!text) {
    return { status: 'empty', text: '' };
  }

  if (text.length > MAX_INPUT_LENGTH) {
    return { status: 'too_long', text: text.slice(0, MAX_INPUT_LENGTH) };
  }

  if (INJECTION_PATTERNS.some((pattern) => pattern.test(text))) {
    return { status: 'injection', text };
  }

  if (SOLUTION_REQUEST_PATTERNS.some((pattern) => pattern.test(text))) {
    return { status: 'solution_request', text };
  }

  // Only flag as clearly off-topic if it's a multi-word non-question/chatter with zero domain terms
  // and not a short ambiguous attempt (short attempts like "not sure" or "help" should go to clarification/AI).
  const lower = text.toLowerCase();
  const hasDomainTerm = BINARY_SEARCH_KEYWORDS.some((kw) => lower.includes(kw));
  const obviousOffTopic =
    !hasDomainTerm &&
    /\b(weather|recipe|pizza|movie|football|soccer|joke|poem|song|capital\s+of|president)\b/i.test(
      lower
    );

  if (obviousOffTopic) {
    return { status: 'off_topic', text };
  }

  return { status: 'ok', text };
}
