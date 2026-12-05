/**
 * Vercel serverless function for /api/tutor.
 */

import { handleTutorRequest } from '../src/handlers/tutorHandler.js';

export default async function handler(req, res) {
  const result = await handleTutorRequest({
    method: req.method,
    query: req.query || {},
    body: req.body || {},
  });
  res.status(result.status).json(result.body);
}
