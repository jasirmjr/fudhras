import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from './Spinner';

/** role: 'member' (purchased users + admin) or 'admin'. */
export default function ProtectedRoute({ role = 'member' }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role === 'admin' && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  if (role === 'member' && !user.hasAccess) return <Navigate to="/#pricing" replace />;

  return <Outlet />;
}
