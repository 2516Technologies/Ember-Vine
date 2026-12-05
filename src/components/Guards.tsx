import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <PageSpinner />;
  if (!session) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, ready, role } = useAuth();
  if (!ready) return <PageSpinner />;
  if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function RequireGuest({ children }: { children: ReactNode }) {
  const { session, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <PageSpinner />;
  if (session) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/account'} replace />;
  return <>{children}</>;
}

export function PageSpinner() {
  return (
    <div className="min-h-[50vh] grid place-items-center">
      <div className="w-8 h-8 rounded-full border-2 border-orange-600 border-t-transparent animate-spin" />
    </div>
  );
}
