import { createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "@/lib/axios";

// Types
export interface EnquiryPayload {
  customerName: string;
  contact: string;
  itemType: string;
  size: string;
  quantity: number;
  deliveryDate: string;
  urgency?: "low" | "medium" | "high";
  notes?: string;
  printType: "digital" | "dye_cut" | "other";
  file?: File | null;
  status?: "pending" | "in_progress" | "completed" | "cancelled";
}

export interface Enquiry {
  _id: string;
  enquiryId: string;
  customerName: string;
  contact: string;
  itemType: string;
  size: string;
  quantity: number;
  deliveryDate: string;
  urgency: string;
  notes?: string;
  printType: string;
  fileUrl?: string;
  status: string;
  raisedBy: {
    _id: string;
    username: string;
    email: string;
  };
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  enquiry?: T;
  enquiries?: T[];
}

// Create enquiry
export const createEnquiry = createAsyncThunk<ApiResponse<Enquiry>, FormData>(
  "enquiries/create",
  async (formData, { rejectWithValue }) => {
    try {
      // ✅ Debug: check what’s inside FormData
      console.log("FormData inside thunk:");
      for (let [key, value] of formData.entries()) {
        console.log(key, value);
      }

      const { data } = await api.post<ApiResponse<Enquiry>>(
        "/enquiries/create",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      console.log(data, "data");
      

      return data;
    } catch (err: any) {
      console.log(err, "err")
      return rejectWithValue(
        
        err.response?.data || { message: "Failed to create enquiry" }
      );
    }
  }
);



// Get all enquiries
export const fetchEnquiries = createAsyncThunk<ApiResponse<Enquiry[]>>(
  "enquiries/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiResponse<Enquiry[]>>("/enquiries");
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to fetch enquiries" });
    }
  }
);

// Get enquiry by ID
export const fetchEnquiryById = createAsyncThunk<ApiResponse<Enquiry>, string>(
  "enquiries/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      
      const { data } = await api.get<ApiResponse<Enquiry>>(`/enquiries/${id}`);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to fetch enquiry" });
    }
  }
);

// Update enquiry
export const updateEnquiry = createAsyncThunk<ApiResponse<Enquiry>, { id: string; updates: Partial<EnquiryPayload> }>(
  "enquiries/update",
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const { data } = await api.put<ApiResponse<Enquiry>>(`/enquiries/${id}`, updates,{ headers: { "Content-Type": "multipart/form-data" } });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to update enquiry" });
    }
  }
);

// Delete enquiry
export const deleteEnquiry = createAsyncThunk<ApiResponse<Enquiry>, string>(
  "enquiries/delete",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.delete<ApiResponse<Enquiry>>(`/enquiries/${id}`);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to delete enquiry" });
    }
  }
);