import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { streamStubbedCompletion } from '../services/ai.js';
import { writeAuditLog } from '../services/audit.js';

export const aiRouter = Router();
aiRouter.use(requireAuth);

aiRouter.post('/complete', async (req, res) => {
  const { prompt, projectId } = req.body as { prompt?: string; projectId?: string };
  if (!prompt || prompt.length > 20_000 || !projectId) {
    return res.status(400).json({ error: 'Invalid prompt/project' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  await writeAuditLog((req as any).user.id, projectId, 'ai.request', { promptLength: prompt.length });
  await streamStubbedCompletion(res, prompt.slice(0, 4_000));
});
