// =============================
// features/auth/authSlice.ts
// Redux slice storing only safe data
// =============================
import { createSlice } from '@reduxjs/toolkit';
import { User } from '@/types/index';
import { fetchProfile, loginUser, logoutUser, registerUser,fetchDesigners,fetchOperators } from './authThunks';

export interface AuthState {
  user: User | null;
  designers: User[];
  operators: User[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  designers: [],
  operators: [],
  status: 'idle',
  error: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
     logout(state) {
      state.user = null
      state.isAuthenticated = false
      state.designers = []
      state.operators = []
    }
  },
  extraReducers: (builder) => {
    builder
      // register
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = (action.payload?.user as User) ?? null;
        state.isAuthenticated = Boolean(action.payload?.user);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as any)?.message ?? 'Registration failed';
      })
      // login
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = (action.payload?.user as User) ?? null;
        state.isAuthenticated = true; // cookie set by server
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as any)?.message ?? 'Login failed';
      })
      // profile
      .addCase(fetchProfile.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = (action.payload?.user as User) ?? (action.payload as any);
        state.isAuthenticated = true;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as any)?.message ?? 'Fetch profile failed';
        state.user = null;
        state.isAuthenticated = false;
      })
      // logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.status = 'idle';
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.error = (action.payload as any)?.message ?? 'Logout failed';
      })
      // fetch designers
      .addCase(fetchDesigners.fulfilled, (state, action) => {
        state.designers = action.payload.designers || [];
      })
      // fetch operators
      .addCase(fetchOperators.fulfilled, (state, action) => {
        state.operators = action.payload.operators || [];
      });
  },
});

export const { clearAuthError, logout } = authSlice.actions;
export default authSlice.reducer;