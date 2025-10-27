// =============================
// features/notification/notificationThunks.ts
// Async thunks for notifications
// =============================
import { createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "@/lib/axios";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  notifications?: T;
  notification?: T;
}

// 🔔 Fetch all user notifications
export const fetchNotifications = createAsyncThunk<
  ApiResponse<any>,
  void
>("notification/fetchNotifications", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get<ApiResponse<any>>("/notifications");
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: err.message });
  }
});
// 🔔 Fetch all user notifications
export const fetchAllNotifications = createAsyncThunk<
  ApiResponse<any>,
  void
>("notification/fetchAllNotifications", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get<ApiResponse<any>>("/notifications/all");
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: err.message });
  }
});

// ✅ Mark notification as read
export const markNotificationAsRead = createAsyncThunk<
  ApiResponse<any>,
  string
>("notification/markNotificationAsRead", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.put<ApiResponse<any>>(`/notifications/${id}/read`);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: err.message });
  }
});

// ❌ Delete notification
export const deleteNotification = createAsyncThunk<
  ApiResponse<any>,
  string
>("notification/deleteNotification", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.delete<ApiResponse<any>>(`/notifications/${id}`);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: err.message });
  }
});