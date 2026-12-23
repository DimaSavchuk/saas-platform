import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type { RootState } from '@/redux/store';
import { clearAuth, setToken } from '@/redux/auth/actions';
import type { ApiResponse } from '@/types/api';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api',
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const { token } = (getState() as RootState).auth;

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

let refreshPromise: Promise<string | null> | null = null;

const refreshToken = async (
  api: Parameters<BaseQueryFn>[1],
  extraOptions: object
) => {
  const result = await rawBaseQuery(
    { url: '/auth/refresh', method: 'POST' },
    api,
    extraOptions
  );
  const data = result.data as ApiResponse<{ accessToken: string }> | undefined;

  return data?.data.accessToken ?? null;
};

const AUTH_URLS = ['/auth/login', '/auth/register', '/auth/refresh'];

const getUrl = (args: string | FetchArgs) =>
  typeof args === 'string' ? args : args.url;

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status !== 401 || AUTH_URLS.includes(getUrl(args))) {
    return result;
  }

  refreshPromise ??= refreshToken(api, extraOptions).finally(() => {
    refreshPromise = null;
  });

  const token = await refreshPromise;

  if (!token) {
    api.dispatch(clearAuth());
    return result;
  }

  api.dispatch(setToken(token));
  result = await rawBaseQuery(args, api, extraOptions);

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['CurrentUser', 'Members', 'Invitations', 'Projects', 'Tasks'],
  endpoints: () => ({}),
});
