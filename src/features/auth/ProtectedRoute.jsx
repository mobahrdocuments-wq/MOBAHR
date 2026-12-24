
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';

export default function ProtectedRoute() {
  const { session, loading } = useAuth();

  if (loading) {
    return <p>Checking login session...</p>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
