// =============================
// features/auth/authThunks.ts
// Async actions calling your Express routes
// =============================
import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/lib/axios';
import { User } from '@/types/index';

// Helpers for response shapes from your API
interface ApiSuccess<T> {
  success: boolean;
  message?: string;
  user?: User;
  token?: string; // server may return token but we won't store it
  data?: T;
}

export const registerUser = createAsyncThunk<ApiSuccess<User> | any, { username: string; mobile: string; password: string; email: string }>(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<ApiSuccess<User>>('/users/register', payload);
      return data;
    } catch (err: any) {
      return rejectWithValue(err);
    }
  }
);

export const loginUser = createAsyncThunk<ApiSuccess<User> | any, { email: string; password: string }>(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<ApiSuccess<User>>('/users/login', payload);
      return data;
    } catch (err: any) {
      return rejectWithValue(err);
    }
  }
);

export const fetchProfile = createAsyncThunk<ApiSuccess<User> | any>(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiSuccess<User>>('/users/profile');
      return data;
    } catch (err: any) {
      return rejectWithValue(err);
    }
  }
);

export const logoutUser = createAsyncThunk<ApiSuccess<null> | any>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.post<ApiSuccess<null>>('/users/logout');
      return data;
    } catch (err: any) {
      return rejectWithValue(err);
    }
  }
);

export const fetchUsers = createAsyncThunk<ApiSuccess<User[]> | any>(
  'auth/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiSuccess<User[]>>('/users');
      return data;
    } catch (err: any) {
      return rejectWithValue(err);
    }
  }
);

export const fetchDesigners = createAsyncThunk<ApiSuccess<User[]> | any>(
  'auth/fetchDesigners',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiSuccess<User[]>>('/users/designers');
      return data;
    } catch (err: any) {
      return rejectWithValue(err);
    }
  }
);
export const fetchOperators = createAsyncThunk<ApiSuccess<User[]> | any>(
  'auth/fetchOperators',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiSuccess<User[]>>('/users/operators');
      return data;
    } catch (err: any) {
      return rejectWithValue(err);
    }
  }
);