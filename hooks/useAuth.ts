// =============================
// hooks/useAuth.ts
// Convenience hook for components/pages
// =============================
'use client';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../app/store/store';
import type { RootState } from '../app/store/rootReducer';
import { clearAuthError } from '../app/features/auth/authSlice';
import { fetchProfile, loginUser, logoutUser, registerUser } from '../app/features/auth/authThunks';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, status, error, isAuthenticated } = useSelector((s: RootState) => s.auth);

  return {
    user,
    status,
    error,
    isAuthenticated,
    login: (p: { mobile: string; password: string }) => dispatch(loginUser(p)),
    register: (p: { username: string; mobile: string; password: string; email: string }) => dispatch(registerUser(p)),
    logout: () => dispatch(logoutUser()),
    loadProfile: () => dispatch(fetchProfile()),
    clearError: () => dispatch(clearAuthError()),
  };
};