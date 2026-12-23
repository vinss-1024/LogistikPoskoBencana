import { Navigate } from 'react-router-dom';
import { getDefaultRouteByRole, useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface-container-low text-light-on-surface-variant">
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
          <span className="material-symbols-outlined text-[20px] animate-spin text-light-primary" aria-hidden="true">progress_activity</span>
          <span className="font-body text-body-md">Memverifikasi sesi...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user.nama_role)) {
    return <Navigate to={getDefaultRouteByRole(user.nama_role)} replace />;
  }

  return children;
}
