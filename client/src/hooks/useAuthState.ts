import { useLocation } from 'react-router';
import type { AuthLocationState } from '@/types/router';

export const useAuthState = () =>
  useLocation().state as AuthLocationState | null;
