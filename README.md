# Teach, Don't Tell — AI Learning Companion

A Socratic Binary Search AI tutor that guides learners to trace the algorithm themselves instead of giving away answers, built with a 3-part responsive Black & White interface, an interest-aware AI Study Chatbot, Teach-Back, and a 60-second Review Lesson.

- **Live Demo:** https://prompt-wars-project-sigma.vercel.app/
- **GitHub Repository:** https://github.com/PriyankaMahto30/prompt-wars-project

## Project Description (134 words)

Teach, Don't Tell is an AI tutor that guides learners to trace Binary Search themselves. Gemini evaluates each explanation in structured JSON, identifies gaps, and writes progressive hints, while application code enforces three turns, two hints, one neutral clarification, and Show Solution rules. A hint guard blocks leaked numbers, and a clearly labelled fallback handles provider failures. Learners receive an evidence-based understanding label and one next step. A three-part Black & White interface offers a study buddy, optional interests (Football, Music, Games, Cooking), a starting estimate, clickable subtopics, a pictorial walkthrough, a skippable demo tour, and a right-hand AI Study Chatbot that explains Binary Search using selected interest situations. Afterwards, learners can teach the concept back in local-only video with a spoken follow-up and custom practice check, or use a timestamped review lesson.

## Stack

- **Frontend:** Plain HTML, CSS, and ES Modules (`public/index.html`, `public/styles.css`, `public/app.js`) with a default Black & White high-contrast theme (and Light theme toggle)
- **Backend:** Stateless Node 20+ serverless functions for Vercel (`api/tutor.js`, `api/teach.js`, `api/ask.js`) and a zero-dependency local dev server (`server.js`)
- **Persistence:** Browser `localStorage` (no database required; raw learner trace text is erased when a run ends)
- **AI:** Gemini REST API with structured JSON schema output (`src/aiClient.js`, `src/qaClient.js`, `src/teachBack.js`), defaulting to `gemini-3.5-flash-lite` via `GEMINI_MODEL`
- **Tests:** `node:test` (`tests/flow.test.js`, `tests/ai.test.js`, `tests/api.test.js`, `tests/teachAndReview.test.js`, `tests/ask.test.js`)

## Setup

### Local Development

1. Requires Node 20+ (tested on Node 24). No `npm install` needed (zero runtime dependencies).
2. Add your Gemini API key to `.env` (gitignored):
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
3. Run tests and start the local server:
   ```bash
   npm test
   npm run dev
   ```
4. Open `http://localhost:3000`.

### Vercel Deployment

Deploy to Vercel and configure environment variables in **Settings → Environment Variables**:
- `GEMINI_API_KEY`
- `GEMINI_MODEL` (optional, defaults to `gemini-3.5-flash-lite`)

## AI Integration & Prompt Structure

- **System prompt (`src/prompts.js`):** Scopes the tutor strictly to the Binary Search Concept Card and practice problem (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`), includes the private reference answer, and defines security and classification rules.
- **Untrusted input isolation:** Learner messages are passed inside a JSON payload (`learnerMessages`), never concatenated into system instructions.
- **Structured output:** Enforces `classification`, 4 boolean `checkpoints` (`mids`, `updates`, `final_index`, `count`), `misconception`, `hint`, and `next_step`.
- **Hint leak guard (`src/hintGuard.js`):** Rejects hints containing numbers not yet written by the learner (allowing `31`, `0`, `8`, and for Hint 2 the first comparison `4` and `23`), regenerates once, and falls back to a built-in safety hint if needed.
- **Fallback (`src/fallback.js`):** Clearly labelled rule-based evaluation used only when the AI provider or schema validation fails.

## Tutoring Flow & Features

- **3-Part Layout:**
  - **Left:** Study buddy picker, optional interests (`Football`, `Music`, `Games`, `Cooking`), starting estimate (pacing guide), clickable **Binary Search Subtopics**, and **Pictorial Concept Walkthrough**.
  - **Center:** Practice problem (`Find 31`), turn/hint meters, 3-turn trace chat log, summary, **Teach-Back**, and 1-minute **Review Lesson**.
  - **Right:** Dedicated **AI Study Chatbot** (`/api/ask`) with quick-question chips, interest-based situational explanations, and unlimited step-by-step Q&A that never consumes trace turns.
- **Enforced Limits:** Max 3 turns (including empty, off-topic, prompt-injection, and Show Solution), max 2 hints (1 if Turn 1 neutral clarification is used).
- **Labels:** `Demonstrated Understanding` (correct before any hint), `Developing` (correct after hints), `Getting Started` (worked solution needed).
- **Teach-Back & Review Lesson:** Up to 3 Teach-Back attempts per finished run (local-only video, spoken follow-up question rephrased with learner interests/gaps, and optional custom practice check). A 60-second captioned Review Lesson is offered after a run ends when the solution was needed or after two consecutive non-mastery runs.

## Limitations

- Single practice problem (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`).
- Run state and preferences are stored in browser `localStorage` per browser/device.
- Browser video recording, speech dictation, and spoken follow-up depend on browser permissions and Web Speech API support.
