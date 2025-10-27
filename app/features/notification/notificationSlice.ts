// =============================
// features/notification/notificationSlice.ts
// Redux slice for notifications
// =============================
import { createSlice } from "@reduxjs/toolkit";
import { fetchNotifications, markNotificationAsRead , deleteNotification,fetchAllNotifications} from "../notification/notificationThunks";

export interface Notification {
  _id: string;
  type: string;
  message: string;
  user: string;
  relatedId?: any;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationState {
  notifications: Notification[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: NotificationState = {
  notifications: [],
  status: "idle",
  error: null,
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    clearNotifications(state) {
      state.notifications = [];
      state.error = null;
      state.status = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      // 🔔 Fetch Notifications
      .addCase(fetchNotifications.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.notifications = action.payload.notifications || [];
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          (action.payload as any)?.message || "Failed to fetch notifications";
      })

      // ✅ Mark as Read
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const updated = action.payload.notification;
        const index = state.notifications.findIndex((n) => n._id === updated._id);
        if (index !== -1) {
          state.notifications[index] = updated;
        }
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        state.error =
          (action.payload as any)?.message || "Failed to mark notification as read";
      })

      // 🗑️ Delete Notification
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const deleted = action.payload.notification;
        state.notifications = state.notifications.filter((n) => n._id !== deleted._id);
      })
      .addCase(deleteNotification.rejected, (state, action) => {
        state.error =
          (action.payload as any)?.message || "Failed to delete notification";
      })

      // 🔔 Fetch All Notifications
      .addCase(fetchAllNotifications.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAllNotifications.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.notifications = action.payload.notifications || [];
      })
      .addCase(fetchAllNotifications.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          (action.payload as any)?.message || "Failed to fetch notifications";
      });
  },
});

export const { clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
