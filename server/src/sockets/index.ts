import { Server } from 'socket.io';
import { verifyJwt } from '../utils/auth.js';

const parseCookieToken = (cookieHeader?: string): string | null => {
  if (!cookieHeader) return null;
  const cookie = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('auth_token='));

  return cookie ? decodeURIComponent(cookie.split('=')[1]) : null;
};

export const registerSocketServer = (io: Server): void => {
  io.use((socket, next) => {
    try {
      const explicit = socket.handshake.auth?.token as string | undefined;
      const fromCookie = parseCookieToken(socket.handshake.headers.cookie);
      const token = explicit ?? fromCookie;
      if (!token) return next(new Error('Unauthorized'));

      const payload = verifyJwt(token);
      (socket.data as { user?: { id: string; email: string } }).user = { id: payload.userId, email: payload.email };
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('join-room', ({ projectId }: { projectId: string }) => {
      socket.join(`project:${projectId}`);
      io.to(`project:${projectId}`).emit('user-joined', { userId: socket.data.user.id });
    });

    socket.on('leave-room', ({ projectId }: { projectId: string }) => {
      socket.leave(`project:${projectId}`);
      io.to(`project:${projectId}`).emit('user-left', { userId: socket.data.user.id });
    });

    socket.on('cursor-move', ({ projectId, fileId, offset }) => {
      socket.to(`project:${projectId}`).emit('cursor-move', { userId: socket.data.user.id, fileId, offset });
    });

    socket.on('file-restored', ({ projectId, fileId, content }) => {
      socket.to(`project:${projectId}`).emit('file-restored', { fileId, content });
    });

    socket.on('disconnecting', () => {
      for (const room of socket.rooms) {
        if (room.startsWith('project:')) {
          io.to(room).emit('user-left', { userId: socket.data.user.id });
        }
      }
    });
  });
};
