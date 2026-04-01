import { useEffect, useRef } from 'react';
import { Terminal as XTerm } from 'xterm';
import type { Socket } from 'socket.io-client';

export const Terminal = ({ socket, enabled, projectId }: { socket: Socket | null; enabled: boolean; projectId: string }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hostRef.current || !socket || !enabled) return;

    const terminal = new XTerm({ cols: 100, rows: 16 });
    terminal.open(hostRef.current);
    socket.emit('terminal:create', { projectId });

    const outputHandler = (payload: { data: string }) => terminal.write(payload.data);
    socket.on('terminal:data', outputHandler);

    const dataDispose = terminal.onData((data) => socket.emit('terminal:input', { projectId, data }));

    return () => {
      socket.emit('terminal:destroy', { projectId });
      socket.off('terminal:data', outputHandler);
      dataDispose.dispose();
      terminal.dispose();
    };
  }, [socket, enabled, projectId]);

  if (!enabled) return <div>Terminal disabled for viewer role.</div>;

  return <div ref={hostRef} style={{ height: 220, borderTop: '1px solid #333' }} />;
};
