import type { ReactElement } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/hooks';

interface Props {
  component: ReactElement;
  redirectTo?: string;
}

export const PrivateRoute = ({ component, redirectTo = '/login' }: Props) => {
  const { isLoggedIn } = useAuth();

  return isLoggedIn ? component : <Navigate to={redirectTo} replace />;
};
