# Teach, Don't Tell

A Socratic Binary Search tutor that guides learners to trace the algorithm themselves instead of giving away the answer, followed by an optional Teach-Back exercise and a targeted 60-second review lesson.

## Project Description (114 words)

Teach, Don't Tell is an AI tutor that helps learners trace Binary Search themselves. Gemini evaluates each explanation, identifies the gap and writes progressive hints in structured JSON, while application code enforces three turns, two hints, one clarification and solution rules. A guard blocks hints that leak new numbers, and a clearly labelled fallback covers provider failures. Learners receive an evidence-based understanding label and one next step. They can then teach the concept back to a chosen character, recording video that stays on their device while only editable text reaches the AI. Learners who keep struggling get a timestamped review lesson.

## Stack

- **Frontend:** Plain HTML, CSS, and ES Modules (`public/index.html`, `public/styles.css`, `public/app.js`)
- **Backend:** Node 20+ serverless functions for Vercel (`api/tutor.js`, `api/teach.js`) and a zero-dependency local dev server (`server.js`)
- **Database:** Supabase Postgres via REST API (`src/storage.js`, `supabase/schema.sql`), with an in-memory store for local development and tests
- **AI:** Gemini REST API with structured JSON schema output (`src/aiClient.js`), defaulting to `gemini-3.5-flash-lite` via `GEMINI_MODEL`
- **Tests:** `node:test` (`tests/flow.test.js`, `tests/ai.test.js`, `tests/api.test.js`, `tests/teachAndReview.test.js`)

## Setup

### Local Development

1. Requires Node 20+ (tested on Node 24). No `npm install` needed (zero runtime dependencies).
2. Copy `.env.example` to `.env` if you want to test with real keys, or run without keys to exercise the rule-based fallback and in-memory store:
   ```bash
   npm test
   npm run dev
   ```
3. Open `http://localhost:3000`.

### Supabase & Vercel Deployment

1. Run [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor to create the `runs` table with Row Level Security enabled and zero browser access.
2. Deploy to Vercel and configure environment variables:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional, defaults to `gemini-3.5-flash-lite`)
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY` (sent server-side in the `apikey` header only)

## AI Integration & Prompt Structure

- **System prompt (`src/prompts.js`):** Scopes the tutor strictly to the Concept Card and practice problem (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`), includes the private reference answer, and defines security and classification rules.
- **Untrusted input isolation:** Learner messages are passed inside a JSON payload (`learnerMessages`), never concatenated into system instructions.
- **Structured output:** Enforces `classification`, 4 boolean `checkpoints` (`mids`, `updates`, `final_index`, `count`), `misconception`, `hint`, and `next_step`.
- **Hint leak guard (`src/hintGuard.js`):** Rejects hints containing numbers not yet written by the learner (allowing `31`, `0`, `8`, and for Hint 2 the first comparison `4` and `23`), regenerates once, and falls back to a built-in safety hint if needed.
- **Fallback (`src/fallback.js`):** Clearly labelled rule-based evaluation used only when the AI provider or schema validation fails.

## Tutoring Flow

- **Max 3 turns:** Every submission counts (including empty, off-topic, and prompt-injection messages).
- **Max 2 hints (1 if Turn 1 clarification is used):** Clarifications are neutral and only allowed on Turn 1; they do not lower the understanding label.
- **Labels:** `Demonstrated Understanding` (correct before any hint), `Developing` (correct after hints), `Getting Started` (solution needed).
- **Privacy & Concurrency:** Updates use optimistic locking (`turn=eq.<expectedTurn>`) so double submissions count once. Raw learner text is erased from stored run state and view when a run finishes.
- **Teach-Back & Review Lesson:** Up to 3 optional Teach-Back attempts per finished run (local-only video, text-only AI feedback). A 60-second captioned review lesson is offered after a run ends when the solution was needed or after two consecutive non-mastery runs.

## Limitations

- Single practice problem (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`).
- In-memory local store resets when `server.js` restarts; configure Supabase for persistent storage.
- Browser video recording and speech dictation depend on browser permissions and vendor support.
