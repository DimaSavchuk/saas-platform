import { useDispatch } from 'react-redux';
import { useLogoutMutation } from '@/redux/api/authApi';
import { baseApi } from '@/redux/api/baseApi';

export const useLogout = () => {
  const [logoutRequest, { isLoading }] = useLogoutMutation();
  const dispatch = useDispatch();

  const logout = async () => {
    await logoutRequest();
    dispatch(baseApi.util.resetApiState());
  };

  return { logout, isLoading };
};
