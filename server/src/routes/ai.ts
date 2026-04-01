import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { streamGeminiCompletion } from '../services/ai.js';
import { writeAuditLog } from '../services/audit.js';
import { redis } from '../config/redis.js';

const MAX_INPUT = 20_000;
const DAILY_LIMIT = 200;
const PROJECT_MINUTE_LIMIT = 30;

export const aiRouter = Router();
aiRouter.use(requireAuth);

aiRouter.post('/complete', async (req, res) => {
  const { prompt, projectId } = req.body as { prompt?: string; projectId?: string };
  const userId = (req as any).user?.id as string | undefined;

  if (!userId || !prompt || prompt.length > MAX_INPUT || !projectId) {
    return res.status(400).json({ error: 'Invalid prompt/project' });
  }

  const dayKey = `ai:daily:${userId}:${new Date().toISOString().slice(0, 10)}`;
  const projectKey = `ai:project:${projectId}:${Math.floor(Date.now() / 60_000)}`;

  const [daily, projectRate] = await Promise.all([redis.incr(dayKey), redis.incr(projectKey)]);
  if (daily === 1) await redis.expire(dayKey, 86_400);
  if (projectRate === 1) await redis.expire(projectKey, 120);

  if (daily > DAILY_LIMIT) return res.status(429).json({ error: 'Daily AI quota exceeded' });
  if (projectRate > PROJECT_MINUTE_LIMIT) return res.status(429).json({ error: 'Project AI rate limit exceeded' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    let outputChars = 0;

    await streamGeminiCompletion(prompt.slice(0, 4_000), projectId, userId, (chunk) => {
      outputChars += chunk.length;
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    });

    await writeAuditLog(userId, projectId, 'ai.request', {
      promptLength: prompt.length,
      outputChars
    });

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI provider request failed';
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
});
