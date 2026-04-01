import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) return <div style={{ padding: 24 }}>Checking authentication...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return <>{children}</>;
};
