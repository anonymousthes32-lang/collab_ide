import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch, ApiError } from '../lib/api';

interface SessionInfo {
  projectId: string;
  role: 'viewer' | 'editor' | 'admin' | 'owner';
  expiresAt: string;
}

export const SharePage = () => {
  const { token = '' } = useParams();
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    apiFetch<SessionInfo>(`/api/sessions/${token}`)
      .then((data) => {
        setSession(data);
        setStatus('ok');
      })
      .catch((err) => {
        if (err instanceof ApiError && (err.status === 404 || err.status === 410)) {
          setStatus('invalid');
          return;
        }
        setStatus('error');
      });
  }, [token]);

  if (status === 'loading') return <div>Checking link...</div>;
  if (status === 'invalid') return <div>Invalid or expired share link.</div>;
  if (status === 'error') return <div>Unable to validate token.</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2>Shared Project Access</h2>
      <p>Role: {session?.role}</p>
      <p>Expires: {new Date(session?.expiresAt ?? '').toLocaleString()}</p>
      <Link to={`/project/${session?.projectId}`}>Open project</Link>
    </div>
  );
};
