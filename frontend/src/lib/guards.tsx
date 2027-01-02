import { Navigate, Outlet, useLocation } from 'react-router';

import { PageLoader } from '@/components/ui/Spinner';
import { afterSignIn } from '@/lib/after-sign-in';
import { useAuthStore } from '@/stores/auth.store';

/**
 *
 */
export function AuthGuard() {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}

/**
 *
 */
export function GuestGuard() {
  const { pathname, search } = useLocation();
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) return <PageLoader />;
  // Registering accepts the invitation already, so only signing in goes on to it
  if (isAuthenticated) {
    return <Navigate to={pathname === '/login' ? afterSignIn(search) : '/dashboard'} replace />;
  }
  return <Outlet />;
}
