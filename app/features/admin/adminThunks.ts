// =============================
// features/admin/adminThunks.ts
// Async actions for admin routes
// =============================
import { createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "@/lib/axios";
import { User } from "@/types/index";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  user?: User;
  users?: User[];
  data?: T;
}

// Get all users
export const fetchAllUsers = createAsyncThunk<ApiResponse<User[]>, void>(
  "admin/fetchAllUsers",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiResponse<User[]>>("/admin/users");
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// Create user
export const createUser = createAsyncThunk<
  ApiResponse<User>,
  { username: string; email: string; mobile: string; role: string; password: string }
>("admin/createUser", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post<ApiResponse<User>>("/admin/users", payload);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: err.message });
  }
});

// Update user
export const updateUser = createAsyncThunk<
  ApiResponse<User>,
  { id: string; username: string; email: string; mobile: string; role: string }
>("admin/updateUser", async (payload, { rejectWithValue }) => {
  try {
    const { id, ...rest } = payload;
    const { data } = await api.put<ApiResponse<User>>(`/admin/users/${id}`, rest);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: err.message });
  }
});

// Toggle user active/inactive
export const toggleUserStatus = createAsyncThunk<ApiResponse<User>, { id: string }>(
  "admin/toggleUserStatus",
  async ({ id }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch<ApiResponse<User>>(`/admin/users/${id}/status`);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// Delete user
export const deleteUser = createAsyncThunk<ApiResponse<null>, { id: string }>(
  "admin/deleteUser",
  async ({ id }, { rejectWithValue }) => {
    try {
      const { data } = await api.delete<ApiResponse<null>>(`/admin/users/${id}`);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);
