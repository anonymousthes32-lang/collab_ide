import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const { user, loading } = useAuth();

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  return (
    <main style={{ padding: 40 }}>
      <h1>Collaborative Cloud IDE</h1>
      <p>Build together in real-time with secure execution and AI assistance.</p>
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(200px,1fr))', gap: 16 }}>
        <article>Real-time collaboration</article>
        <article>Secure container execution</article>
        <article>AI code assistant</article>
        <article>Snapshot versioning</article>
      </section>
      <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
        {user ? (
          <Link to="/dashboard">Dashboard</Link>
        ) : (
          <>
            <Link to="/register">Register</Link>
            <Link to="/login">Login</Link>
          </>
        )}
      </div>
    </main>
  );
};
