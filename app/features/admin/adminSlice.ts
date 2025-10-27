// =============================
// features/admin/adminSlice.ts
// Redux slice for admin actions
// =============================
import { createSlice } from "@reduxjs/toolkit";
import { User } from "@/types/index";
import {
  fetchAllUsers,
  createUser,
  updateUser,
  toggleUserStatus,
  deleteUser,
} from "./adminThunks";

export interface AdminState {
  users: User[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: AdminState = {
  users: [],
  status: "idle",
  error: null,
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all users
    builder
      .addCase(fetchAllUsers.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.users = action.payload.users || [];
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as any)?.message || "Failed to fetch users";
      });

    // Create user
    builder
      .addCase(createUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.user) {
          state.users.push(action.payload.user);
        }
      })
      .addCase(createUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as any)?.message || "Create user failed";
      });

    // Update user
    builder
      .addCase(updateUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.user) {
          state.users = state.users.map((u) =>
            u._id === action.payload.user?._id ? action.payload.user : u
          );
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as any)?.message || "Update failed";
      });

    // Toggle user status
    builder
      .addCase(toggleUserStatus.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.user) {
          state.users = state.users.map((u) =>
            u._id === action.payload.user?._id ? action.payload.user : u
          );
        }
      })
      .addCase(toggleUserStatus.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as any)?.message || "Toggle status failed";
      });

    // Delete user
    builder
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        const id = (action.meta.arg as { id: string }).id;
        state.users = state.users.filter((u) => u._id !== id);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as any)?.message || "Delete failed";
      });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
