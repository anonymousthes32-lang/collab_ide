import 'dotenv/config';

const requireVar = (value: string | undefined, name: string): string => {
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  dbUrl: requireVar(process.env.DATABASE_URL, 'DATABASE_URL'),
  redisUrl: requireVar(process.env.REDIS_URL, 'REDIS_URL'),
  jwtSecret: requireVar(process.env.JWT_SECRET, 'JWT_SECRET'),
  clientOrigin: requireVar(process.env.CLIENT_ORIGIN, 'CLIENT_ORIGIN'),
  dockerSocketPath: process.env.DOCKER_SOCKET_PATH ?? '/var/run/docker.sock',
  googleAiKey: process.env.GOOGLE_AI_KEY ?? '',
  googleAiModel: process.env.GOOGLE_AI_MODEL ?? 'gemini-1.5-flash'
};

export const isProd = env.nodeEnv === 'production';
