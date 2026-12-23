import { createSlice } from '@reduxjs/toolkit';
import { authApi } from '@/redux/api/authApi';
import { clearAuth, setToken } from './actions';
import { handleClear, handleRefreshPending, handleToken } from './handlers';

export interface AuthState {
  token: string | null;
  isLoggedIn: boolean;
  isRefreshing: boolean;
}

const initialState: AuthState = {
  token: null,
  isLoggedIn: false,
  isRefreshing: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: builder =>
    builder
      .addCase(setToken, (state, action) =>
        handleToken(state, {
          ...action,
          payload: { accessToken: action.payload },
        })
      )
      .addCase(clearAuth, handleClear)
      .addMatcher(authApi.endpoints.login.matchFulfilled, handleToken)
      .addMatcher(authApi.endpoints.register.matchFulfilled, handleToken)
      .addMatcher(authApi.endpoints.refresh.matchPending, handleRefreshPending)
      .addMatcher(authApi.endpoints.refresh.matchFulfilled, handleToken)
      .addMatcher(authApi.endpoints.refresh.matchRejected, handleClear)
      .addMatcher(authApi.endpoints.logout.matchFulfilled, handleClear)
      .addMatcher(authApi.endpoints.logout.matchRejected, handleClear),
});

export const authReducer = authSlice.reducer;
