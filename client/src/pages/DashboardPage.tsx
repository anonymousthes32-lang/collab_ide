import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { ApiErrorBanner } from '../components/ApiErrorBanner';

interface Project {
  id: string;
  name: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  createdAt: string;
}

export const DashboardPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await apiFetch<Project[]>('/api/projects');
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load projects');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const createProject = async () => {
    if (!name.trim()) return;
    await apiFetch('/api/projects', { method: 'POST', body: JSON.stringify({ name }) });
    setName('');
    await load();
  };

  const deleteProject = async (id: string) => {
    await apiFetch(`/api/projects/${id}`, { method: 'DELETE' });
    await load();
  };

  const filtered = useMemo(
    () => projects.filter((project) => project.name.toLowerCase().includes(search.toLowerCase())),
    [projects, search]
  );

  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard</h2>
      <ApiErrorBanner message={error} />
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects" />
      <div style={{ display: 'flex', gap: 8, margin: '8px 0' }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New project name" />
        <button onClick={createProject}>Create project</button>
      </div>
      {filtered.map((project) => (
        <div key={project.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #ddd', padding: 8 }}>
          <span>
            <Link to={`/project/${project.id}`}>{project.name}</Link> <small>[{project.role}]</small>
          </span>
          <span>
            <small>{new Date(project.createdAt).toLocaleString()}</small>
            {project.role === 'owner' && <button onClick={() => deleteProject(project.id)}>Delete</button>}
          </span>
        </div>
      ))}
    </div>
  );
};
