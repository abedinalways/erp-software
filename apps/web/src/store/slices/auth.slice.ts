import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from '@expotrims/shared-types';
import { setInMemoryAccessToken } from '../api/token-store';

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isInitialized: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ accessToken: string; user: AuthUser }>,
    ) {
      setInMemoryAccessToken(action.payload.accessToken);
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.isInitialized = true;
    },
    setUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isInitialized = true;
    },
    clearAuth(state) {
      setInMemoryAccessToken(null);
      state.user = null;
      state.isAuthenticated = false;
      state.isInitialized = true;
    },
    markAuthInitialized(state) {
      state.isInitialized = true;
    },
  },
});

export const { setCredentials, setUser, clearAuth, markAuthInitialized } =
  authSlice.actions;

export const authReducer = authSlice.reducer;
