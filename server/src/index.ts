import http from 'node:http';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { Server } from 'socket.io';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { authRouter } from './routes/auth.js';
import { projectsRouter } from './routes/projects.js';
import { filesRouter } from './routes/files.js';
import { snapshotsRouter } from './routes/snapshots.js';
import { sessionsRouter } from './routes/sessions.js';
import { aiRouter } from './routes/ai.js';
import { healthRouter } from './routes/health.js';
import { globalRateLimit } from './middleware/rateLimit.js';
import { registerSocketServer } from './sockets/index.js';
import { startContainerCleanupWorker } from './workers/containerCleanup.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(pinoHttp({ logger }));
app.use(globalRateLimit);

app.use('/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/files', filesRouter);
app.use('/api/snapshots', snapshotsRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/ai', aiRouter);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: env.clientOrigin, credentials: true }
});
registerSocketServer(io);

const cleanupInterval = startContainerCleanupWorker();

server.listen(env.port, () => {
  logger.info(`Server listening on ${env.port}`);
});

const shutdown = (): void => {
  clearInterval(cleanupInterval);
  io.close();
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
