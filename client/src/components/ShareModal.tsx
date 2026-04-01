import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

interface SessionItem {
  id: string;
  role: string;
  expiresAt: string;
  revoked: boolean;
}

export const ShareModal = ({ projectId, open, onClose }: { projectId: string; open: boolean; onClose: () => void }) => {
  const [role, setRole] = useState('viewer');
  const [hours, setHours] = useState(24);
  const [link, setLink] = useState('');
  const [sessions, setSessions] = useState<SessionItem[]>([]);

  const loadSessions = async () => {
    const data = await apiFetch<SessionItem[]>(`/api/projects/${projectId}/sessions`);
    setSessions(data);
  };

  useEffect(() => {
    if (open) void loadSessions();
  }, [open]);

  const create = async () => {
    const data = await apiFetch<{ token: string }>(`/api/projects/${projectId}/share`, {
      method: 'POST',
      body: JSON.stringify({ role, expiresInHours: hours })
    });
    setLink(`${window.location.origin}/share/${data.token}`);
    await loadSessions();
  };

  const revoke = async (id: string) => {
    await apiFetch(`/api/sessions/${id}/revoke`, { method: 'POST' });
    await loadSessions();
  };

  if (!open) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)' }}>
      <div style={{ width: 500, margin: '8vh auto', background: '#fff', padding: 20 }}>
        <h3>Share project</h3>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="viewer">viewer</option>
          <option value="editor">editor</option>
        </select>
        <input type="number" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
        <button onClick={create}>Generate link</button>
        {link && <input readOnly value={link} onFocus={(e) => e.target.select()} />}
        <h4>Sessions</h4>
        {sessions.map((session) => (
          <div key={session.id}>
            {session.role} - {new Date(session.expiresAt).toLocaleString()} {session.revoked ? '(revoked)' : ''}
            {!session.revoked && <button onClick={() => revoke(session.id)}>Revoke</button>}
          </div>
        ))}
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};
