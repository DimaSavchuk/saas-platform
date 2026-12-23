import type { ReactElement } from 'react';
import { Navigate } from 'react-router';
import { useAuth, useAuthState } from '@/hooks';

interface Props {
  component: ReactElement;
  redirectTo?: string;
}

export const RestrictedRoute = ({ component, redirectTo = '/' }: Props) => {
  const { isLoggedIn } = useAuth();
  const target = useAuthState()?.from ?? redirectTo;

  return isLoggedIn ? <Navigate to={target} replace /> : component;
};
