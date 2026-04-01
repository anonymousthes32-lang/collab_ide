import { useEffect, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';

export const useSocket = (enabled: boolean): Socket | null => {
  const socket = useMemo(() => {
    if (!enabled) return null;
    return io(import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000', {
      withCredentials: true,
      autoConnect: false,
      reconnection: true
    });
  }, [enabled]);

  useEffect(() => {
    if (!socket) return;

    socket.connect();

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [socket]);

  return socket;
};

export const throttle = <T extends (...args: any[]) => void>(fn: T, wait: number): T => {
  let last = 0;
  return ((...args: Parameters<T>) => {
    const now = Date.now();
    if (now - last >= wait) {
      last = now;
      fn(...args);
    }
  }) as T;
};
