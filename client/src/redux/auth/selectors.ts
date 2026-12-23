import type { RootState } from '@/redux/store';

export const selectToken = (state: RootState) => state.auth.token;

export const selectIsLoggedIn = (state: RootState) => state.auth.isLoggedIn;

export const selectIsRefreshing = (state: RootState) => state.auth.isRefreshing;
