import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export function ProtectedRoute({ admin = false }: { admin?: boolean }) {
  const ready = useAuthStore((s) => s.ready);
  const session = useAuthStore((s) => s.session);
  const profile = useAuthStore((s) => s.profile);
  const location = useLocation();

  if (!ready || (session && admin && !profile)) {
    return <p className="p-10 text-center font-vfd text-2xl text-dial" role="status">Sintonizando…</p>;
  }
  if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  // La seguridad real la imponen las políticas RLS; esto es solo UX.
  if (admin && profile?.role !== 'admin') return <Navigate to="/panel" replace />;
  return <Outlet />;
}
