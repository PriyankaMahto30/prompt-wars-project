# Teach, Don't Tell — AI Learning Companion

A Socratic Binary Search AI tutor that guides learners to trace the algorithm themselves instead of giving away answers, built with a 3-part responsive Black & White interface, an interest-aware AI Study Chatbot, Teach-Back, and a 60-second Review Lesson.

- **Live Demo:** https://prompt-wars-project-sigma.vercel.app/
- **GitHub Repository:** https://github.com/PriyankaMahto30/prompt-wars-project

## Project Description (134 words)

Teach, Don't Tell is an AI tutor that guides learners to trace Binary Search themselves. Gemini evaluates each explanation in structured JSON, identifies gaps, and writes progressive hints, while application code enforces three turns, two hints, one neutral clarification, and Show Solution rules. A hint guard blocks leaked numbers, and a clearly labelled fallback handles provider failures. Learners receive an evidence-based understanding label and one next step. A three-part Black & White interface offers a study buddy, optional interests (Football, Music, Games, Cooking), a starting estimate, clickable subtopics, a pictorial walkthrough, a skippable demo tour, and a right-hand AI Study Chatbot that explains Binary Search using selected interest situations. Afterwards, learners can teach the concept back in local-only video with a spoken follow-up and custom practice check, or use a timestamped review lesson.

## Stack

- **Frontend:** Plain HTML, CSS, and ES Modules
- **Backend:** Stateless Node 20+ serverless functions for Vercel and a zero-dependency local dev server
- **Persistence:** Browser `localStorage`
- **AI:** Gemini REST API with structured JSON schema output
- **Tests:** `node:test`
