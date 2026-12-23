import { createAction } from '@reduxjs/toolkit';

export const setToken = createAction<string>('auth/setToken');
export const clearAuth = createAction('auth/clearAuth');
