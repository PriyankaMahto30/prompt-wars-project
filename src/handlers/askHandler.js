/**
 * Request handler for /api/ask.
 * Answers unlimited conceptual and step-by-step questions without consuming
 * tutoring trace turns or hints.
 */

import { MAX_INPUT_LENGTH } from '../concept.js';
import { screenInput } from '../screening.js';
import { answerQuestion } from '../qaClient.js';

export async function handleAskRequest({
  method,
  body = {},
  asker = answerQuestion,
}) {
  if (method !== 'POST') {
    return { status: 405, body: { error: 'Method not allowed.' } };
  }

  const rawQuestion = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!rawQuestion) {
    return { status: 400, body: { error: 'Please select an option or type a question first.' } };
  }

  const text = rawQuestion.slice(0, MAX_INPUT_LENGTH);
  const screening = screenInput(text);

  if (screening.status === 'injection') {
    return {
      status: 200,
      body: {
        answer: 'I can only answer questions about Binary Search and this practice problem.',
        followUpOptions: [
          'How is mid calculated?',
          'How do low and high update?',
          'Walk me through Step 1 slowly',
        ],
        fallback: false,
      },
    };
  }

  if (screening.status === 'off_topic') {
    return {
      status: 200,
      body: {
        answer: "Let's stay focused on Binary Search. Ask about mid, low/high updates, sorting, or complexity!",
        followUpOptions: [
          'How is mid calculated?',
          'Why must the array be sorted?',
          'When does the search stop?',
        ],
        fallback: false,
      },
    };
  }

  const history = Array.isArray(body?.history)
    ? body.history.filter((h) => typeof h === 'string').slice(-6)
    : [];
  const interests = Array.isArray(body?.interests)
    ? body.interests.filter((i) => typeof i === 'string').slice(0, 4)
    : [];
  const startingEstimate =
    typeof body?.startingEstimate === 'string' ? body.startingEstimate : 'basics';

  const result = await asker({ question: text, history, interests, startingEstimate });
  return { status: 200, body: result };
}
