import { createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "@/lib/axios";

export interface DesignJob {
  _id: string;
  enquiry: {
    _id: string;
    customerName: string;
    contact: string;
    itemType: string;
    size: string;
    quantity: number;
    deliveryDate: string;
  };
  designer: {
    _id: string;
    username: string;
    email: string;
  };
  draftUrls: { url: string }[];
  status: "pending" | "in_progress" | "shared_for_approval" | "approved" | "ready";
  sharedAt?: string;
  approvedAt?: string;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  designJob?: T;
  designJobs?: T[];
}

// Create design job (linked to enquiry)
// Thunk ko dono params accept karne ke liye update karo
export const createDesignJob = createAsyncThunk<
  ApiResponse<DesignJob>, // return type
  { enquiryId: string; designerId: string } // arg type
>(
  "designs/create",
  async ({ enquiryId, designerId }, { rejectWithValue }) => {
    try {
      const { data } = await api.post<ApiResponse<DesignJob>>(
        `/designs/${enquiryId}`,
        { designerId } // ✅ body me designerId bhejna
      );
      return data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || { message: "Failed to create design job" }
      );
    }
  }
);


// Fetch all design jobs
export const fetchDesignJobs = createAsyncThunk<ApiResponse<DesignJob[]>, string | undefined>(
  "designs/fetchAll",
  async (status, { rejectWithValue }) => {
    try {
      const url = status ? `/designs?status=${status}` : "/designs";
      const { data } = await api.get<ApiResponse<DesignJob[]>>(url);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to fetch design jobs" });
    }
  }
);

// Upload draft file
export const uploadDraft = createAsyncThunk<ApiResponse<DesignJob>, { id: string; file: File }>(
  "designs/uploadDraft",
  async ({ id, file }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("draft", file);

      const { data } = await api.post<ApiResponse<DesignJob>>(
        `/designs/${id}/draft`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to upload draft" });
    }
  }
);

// Update status
export const updateDesignStatus = createAsyncThunk<ApiResponse<DesignJob>, { id: string; status: string }>(
  "designs/updateStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.put<ApiResponse<DesignJob>>(`/designs/${id}/status`, { status });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to update design status" });
    }
  }
);

// Fetch single design job by ID
export const fetchDesignJobById = createAsyncThunk<ApiResponse<DesignJob>, string>(
  "designs/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiResponse<DesignJob>>(`/designs/${id}`);
      console.log(data, "data");
      
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to fetch design job" });
    }
  }
);

// Add comment to design job
export const addCommentToDesign = createAsyncThunk<
  ApiResponse<DesignJob>,
  { id: string; comment: string }
>(
  "designs/addComment",
  async ({ id, comment }, { rejectWithValue }) => {
    try {
      const { data } = await api.post<ApiResponse<DesignJob>>(
        `/designs/${id}/comment`,
        { comment }
      );
      return data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || { message: "Failed to add comment" }
      );
    }
  }
);


