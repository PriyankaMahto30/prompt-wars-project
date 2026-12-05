/**
 * Vercel serverless function for /api/ask.
 */

import { handleAskRequest } from '../src/handlers/askHandler.js';

export default async function handler(req, res) {
  const result = await handleAskRequest({
    method: req.method,
    body: req.body || {},
  });
  res.status(result.status).json(result.body);
}
