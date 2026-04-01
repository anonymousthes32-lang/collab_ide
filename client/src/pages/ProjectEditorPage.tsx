import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket, throttle } from '../hooks/useSocket';
import { apiFetch } from '../lib/api';
import { FileNode } from '../utils/tree';
import { FileTree } from '../components/FileTree';
import { EditorPane } from '../components/EditorPane';
import { Terminal } from '../components/Terminal';
import { AIPanel } from '../components/AIPanel';
import { SnapshotPanel } from '../components/SnapshotPanel';
import { PresenceBar } from '../components/PresenceBar';
import { ShareModal } from '../components/ShareModal';

interface Project {
  id: string;
  name: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
}

interface Snapshot {
  id: string;
  merkleHash: string;
  createdAt: string;
}

export const ProjectEditorPage = () => {
  const { id = '' } = useParams();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const socket = useSocket(Boolean(id));

  const [project, setProject] = useState<Project | null>(null);
  const [files, setFiles] = useState<FileNode[]>([]);
  const [activeFile, setActiveFile] = useState<FileNode | null>(null);
  const [content, setContent] = useState('');
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [presence, setPresence] = useState<Array<{ userId: string }>>([]);
  const [shareOpen, setShareOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(true);

  const canEdit = useMemo(() => ['owner', 'admin', 'editor'].includes(project?.role ?? 'viewer'), [project?.role]);
  const canShare = project?.role === 'owner';

  const loadProject = async () => {
    const projectData = await apiFetch<Project>(`/api/projects/${id}`);
    setProject(projectData);
    const fileData = await apiFetch<FileNode[]>(`/api/projects/${id}/files`);
    setFiles(fileData);
    if (fileData[0]) {
      setActiveFile(fileData[0]);
      setContent(fileData[0].content);
    }
  };

  useEffect(() => {
    void loadProject();
  }, [id]);

  useEffect(() => {
    if (!activeFile) return;
    apiFetch<Snapshot[]>(`/api/files/${activeFile.id}/snapshots`).then(setSnapshots).catch(() => setSnapshots([]));
  }, [activeFile?.id]);

  useEffect(() => {
    if (!socket || !project) return;

    socket.emit('join-room', { projectId: project.id });

    socket.on('user-joined', (payload: { userId: string }) => setPresence((prev) => [...prev.filter((user) => user.userId !== payload.userId), payload]));
    socket.on('user-left', (payload: { userId: string }) => setPresence((prev) => prev.filter((user) => user.userId !== payload.userId)));
    socket.on('file-restored', (payload: { fileId: string; content: string }) => {
      if (payload.fileId === activeFile?.id) setContent(payload.content);
    });

    return () => {
      socket.emit('leave-room', { projectId: project.id });
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('file-restored');
    };
  }, [socket, project?.id, activeFile?.id]);

  const saveDebounced = useMemo(
    () =>
      throttle(async (next: string) => {
        if (!activeFile || !canEdit) return;
        await apiFetch(`/api/files/${activeFile.id}`, { method: 'PUT', body: JSON.stringify({ content: next }) });
      }, 400),
    [activeFile?.id, canEdit]
  );

  const onChange = (next: string) => {
    setContent(next);
    saveDebounced(next);
    socket?.emit('cursor-move', { projectId: id, fileId: activeFile?.id, offset: next.length });
  };

  const restoreSnapshot = async (snapshotId: string) => {
    const restored = await apiFetch<FileNode>(`/api/snapshots/${snapshotId}/restore`, { method: 'POST' });
    setContent(restored.content);
  };

  return (
    <div style={{ height: '100vh', display: 'grid', gridTemplateRows: '48px 1fr 32px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #ddd', padding: 8 }}>
        <strong>{project?.name ?? 'Loading...'}</strong>
        <div style={{ display: 'flex', gap: 8 }}>
          {canShare && <button onClick={() => setShareOpen(true)}>Share</button>}
          <button onClick={async () => { await logout(); navigate('/login'); }}>Logout</button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 320px' }}>
        <aside style={{ borderRight: '1px solid #ddd', padding: 8 }}>
          <FileTree files={files} activeFileId={activeFile?.id} onSelect={(file) => { setActiveFile(file); setContent(file.content); }} />
        </aside>

        <main style={{ display: 'grid', gridTemplateRows: terminalOpen ? '1fr 220px' : '1fr' }}>
          <EditorPane value={content} onChange={onChange} />
          {terminalOpen && <Terminal socket={socket} enabled={canEdit} projectId={id} />}
        </main>

        <aside style={{ borderLeft: '1px solid #ddd', padding: 8, display: 'grid', gap: 16, alignContent: 'start' }}>
          <button onClick={() => setTerminalOpen((open) => !open)}>{terminalOpen ? 'Hide terminal' : 'Show terminal'}</button>
          <AIPanel projectId={id} fileContext={content} />
          <SnapshotPanel snapshots={snapshots} canRestore={canEdit} onRestore={restoreSnapshot} />
        </aside>
      </div>

      <PresenceBar users={presence} />

      {project && <ShareModal projectId={project.id} open={shareOpen} onClose={() => setShareOpen(false)} />}
    </div>
  );
};
