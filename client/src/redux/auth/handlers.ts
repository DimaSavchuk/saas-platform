import type { PayloadAction } from '@reduxjs/toolkit';
import type { AuthState } from './authSlice';

export const handleToken = (
  state: AuthState,
  action: PayloadAction<{ accessToken: string }>
) => {
  state.token = action.payload.accessToken;
  state.isLoggedIn = true;
  state.isRefreshing = false;
};

export const handleClear = (state: AuthState) => {
  state.token = null;
  state.isLoggedIn = false;
  state.isRefreshing = false;
};

export const handleRefreshPending = (state: AuthState) => {
  state.isRefreshing = true;
};
