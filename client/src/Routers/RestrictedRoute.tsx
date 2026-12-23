import type { ReactElement } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/hooks';

interface Props {
  component: ReactElement;
  redirectTo?: string;
}

export const RestrictedRoute = ({ component, redirectTo = '/' }: Props) => {
  const { isLoggedIn } = useAuth();

  return isLoggedIn ? <Navigate to={redirectTo} replace /> : component;
};
