import { useSelector } from 'react-redux';
import { useCurrentQuery } from '@/redux/api/authApi';
import { selectIsLoggedIn, selectIsRefreshing } from '@/redux/auth/selectors';

export const useAuth = () => {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const isRefreshing = useSelector(selectIsRefreshing);
  const { data, isLoading } = useCurrentQuery(undefined, { skip: !isLoggedIn });

  return {
    isLoggedIn,
    isRefreshing: isRefreshing || (isLoggedIn && isLoading),
    user: data?.user ?? null,
    organizations: data?.organizations ?? [],
  };
};
