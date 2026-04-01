# Collaborative Cloud IDE

Production-oriented monorepo scaffold for a collaborative cloud IDE with secure backend controls.

## Quick start

```bash
cp .env.example .env
# set GOOGLE_AI_KEY in .env
docker compose up --build
```

## Included

- React + Vite + Monaco client scaffold
- Express + Prisma + Redis + Socket.io server scaffold
- JWT cookie auth routes
- Role-aware project access middleware
- File APIs with path normalization and size caps
- Snapshot creation/restoration with dedupe + retention
- Secure share token hashing
- SSE AI endpoint backed by Google Gemini (via GOOGLE_AI_KEY)
- Dockerized compose stack (client/server/postgres/redis)
