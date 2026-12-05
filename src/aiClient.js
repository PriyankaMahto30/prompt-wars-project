/**
 * Gemini AI client with structured JSON output, hint leak guard regeneration,
 * and automatic rule-based fallback on provider or schema failure.
 */

import {
  TUTOR_RESPONSE_SCHEMA,
  buildTutorSystemPrompt,
  buildTutorUserPayload,
} from './prompts.js';
import { checkHint } from './hintGuard.js';
import { evaluateWithFallback, getSafetyHint } from './fallback.js';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

const VALID_CLASSIFICATIONS = new Set([
  'correct',
  'partial',
  'incorrect',
  'needs_clarification',
  'off_topic',
  'injection',
  'solution_request',
]);

/**
 * Validate and normalize parsed AI output against the expected schema.
 * Throws if malformed.
 * @param {unknown} data
 */
export function validateTutorOutput(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('AI output is not an object');
  }
  if (!VALID_CLASSIFICATIONS.has(data.classification)) {
    throw new Error(`Invalid classification: ${data.classification}`);
  }
  const cp = data.checkpoints;
  if (
    !cp ||
    typeof cp !== 'object' ||
    typeof cp.mids !== 'boolean' ||
    typeof cp.updates !== 'boolean' ||
    typeof cp.final_index !== 'boolean' ||
    typeof cp.count !== 'boolean'
  ) {
    throw new Error('Malformed checkpoints in AI output');
  }
  if (typeof data.hint !== 'string') {
    throw new Error('Missing hint string in AI output');
  }
  return {
    classification: data.classification,
    checkpoints: {
      mids: cp.mids,
      updates: cp.updates,
      final_index: cp.final_index,
      count: cp.count,
    },
    misconception: typeof data.misconception === 'string' ? data.misconception : '',
    hint: data.hint,
    next_step: typeof data.next_step === 'string' ? data.next_step : '',
  };
}

/**
 * Call the Gemini generateContent REST API with structured JSON output.
 */
export async function callGemini({
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  systemPrompt,
  userPrompt,
  responseSchema,
  fetchImpl = fetch,
}) {
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema,
        temperature: 0.2,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini API error ${res.status}: ${errText.slice(0, 200)}`);
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini API returned empty content');
  }

  return JSON.parse(rawText);
}

/**
 * Evaluate a learner turn using Gemini, enforce the hint leak guard (regenerating once
 * if numbers leak), and fall back to rule-based evaluation if AI fails.
 */
export async function evaluateTutorTurn({
  learnerHistory,
  turn,
  hintsUsed,
  previousHints,
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
  fetchImpl = fetch,
}) {
  const hintLevel = hintsUsed + 1;
  const systemPrompt = buildTutorSystemPrompt();

  try {
    const raw = await callGemini({
      apiKey,
      model,
      systemPrompt,
      userPrompt: buildTutorUserPayload({
        learnerMessages: learnerHistory,
        turn,
        hintsUsed,
        previousHints,
      }),
      responseSchema: TUTOR_RESPONSE_SCHEMA,
      fetchImpl,
    });

    const evaluation = validateTutorOutput(raw);
    let hintText = evaluation.hint;
    let fallbackUsed = false;

    // Check hint leak guard when a hint might be shown
    if (
      evaluation.classification === 'partial' ||
      evaluation.classification === 'incorrect'
    ) {
      const guard = checkHint(hintText, { learnerHistory, previousHints, hintLevel });
      if (!guard.ok) {
        // Regenerate once with strictNoNewNumbers
        try {
          const retryRaw = await callGemini({
            apiKey,
            model,
            systemPrompt,
            userPrompt: buildTutorUserPayload({
              learnerMessages: learnerHistory,
              turn,
              hintsUsed,
              previousHints,
              strictNoNewNumbers: true,
            }),
            responseSchema: TUTOR_RESPONSE_SCHEMA,
            fetchImpl,
          });
          const retryEval = validateTutorOutput(retryRaw);
          const retryGuard = checkHint(retryEval.hint, {
            learnerHistory,
            previousHints,
            hintLevel,
          });
          if (retryGuard.ok) {
            hintText = retryEval.hint;
          } else {
            hintText = getSafetyHint(hintLevel, previousHints);
            fallbackUsed = true;
          }
        } catch {
          hintText = getSafetyHint(hintLevel, previousHints);
          fallbackUsed = true;
        }
      }
    }

    return { evaluation, hintText, fallbackUsed };
  } catch {
    const fallbackEval = evaluateWithFallback(learnerHistory, hintLevel);
    return {
      evaluation: fallbackEval,
      hintText: fallbackEval.hint,
      fallbackUsed: true,
    };
  }
}
