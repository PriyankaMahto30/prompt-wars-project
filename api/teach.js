/**
 * Vercel serverless function for /api/teach.
 */

import { handleTeachRequest } from '../src/handlers/teachHandler.js';

export default async function handler(req, res) {
  const result = await handleTeachRequest({
    method: req.method,
    body: req.body || {},
  });
  res.status(result.status).json(result.body);
}
