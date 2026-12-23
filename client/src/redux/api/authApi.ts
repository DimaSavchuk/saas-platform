import { baseApi } from './baseApi';
import type {
  ApiResponse,
  Credentials,
  CurrentUser,
  RegisterBody,
  User,
} from '@/types/api';

interface AuthPayload {
  user: User;
  accessToken: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: build => ({
    register: build.mutation<AuthPayload, RegisterBody>({
      query: body => ({ url: '/auth/register', method: 'POST', body }),
      transformResponse: (response: ApiResponse<AuthPayload>) => response.data,
      invalidatesTags: ['CurrentUser'],
    }),
    login: build.mutation<AuthPayload, Credentials>({
      query: body => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: (response: ApiResponse<AuthPayload>) => response.data,
      invalidatesTags: ['CurrentUser'],
    }),
    refresh: build.mutation<{ accessToken: string }, void>({
      query: () => ({ url: '/auth/refresh', method: 'POST' }),
      transformResponse: (response: ApiResponse<{ accessToken: string }>) =>
        response.data,
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    current: build.query<CurrentUser, void>({
      query: () => '/auth/current',
      transformResponse: (response: ApiResponse<CurrentUser>) => response.data,
      providesTags: ['CurrentUser'],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useRefreshMutation,
  useLogoutMutation,
  useCurrentQuery,
} = authApi;
