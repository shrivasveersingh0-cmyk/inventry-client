// =============================
// features/print/printThunks.ts
// Async actions calling Express routes
// =============================
import { createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "@/lib/axios";

export interface PrintJob {
  _id: string;
  status: string;
  progress: number;
  notes?: string;
  jobMeta: {
    customerName: string;
    contact: string;
    itemType: string;
    size: string;
    quantity: number;
    deliveryDate: string;
    printType: string;
  };
  assignedTo?: { _id: string; username: string; email: string; role: string };
  printedSampleUrl?: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiSuccess<T> {
  success: boolean;
  message?: string;
  printJob?: PrintJob;
  printJobs?: PrintJob[];
  job?: PrintJob;
  counts?: { _id: string; count: number }[];
  data?: T;
}

// assign print job
export const assignPrintJob = createAsyncThunk<
  ApiSuccess<PrintJob>,
  { designId: string; assignedTo: string; notes?: string }
>("print/assign", async ({ designId, ...payload }, { rejectWithValue }) => {
  try {
    const { data } = await api.post<ApiSuccess<PrintJob>>(
      `/print/${designId}/assign`,
      payload
    );
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: "Failed to assign print job" });
  }
});

// fetch all print jobs (with optional filters)
export const fetchPrintJobs = createAsyncThunk<
  ApiSuccess<PrintJob[]>,
  { status?: string; assignedTo?: string; from?: string; to?: string; q?: string } | void
>("print/fetchAll", async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get<ApiSuccess<PrintJob[]>>("/print", { params });
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: "Failed to fetch print jobs" });
  }
});

// fetch single print job by id
export const fetchPrintJobById = createAsyncThunk<ApiSuccess<PrintJob>, string>(
  "print/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiSuccess<PrintJob>>(`/print/${id}`);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to fetch print job" });
    }
  }
);

// update progress
export const updatePrintProgress = createAsyncThunk<
  ApiSuccess<PrintJob>,
  { id: string; progress: number; notes?: string }
>("print/updateProgress", async ({ id, ...payload }, { rejectWithValue }) => {
  try {
    const { data } = await api.put<ApiSuccess<PrintJob>>(`/print/${id}/progress`, payload);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: "Failed to update progress" });
  }
});

// upload sample image
export const uploadSample = createAsyncThunk<
  ApiSuccess<PrintJob>,
  { id: string; file: File }
>("print/uploadSample", async ({ id, file }, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append("sample", file);
    const { data } = await api.post<ApiSuccess<PrintJob>>(
      `/print/${id}/sample`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: "Failed to upload sample" });
  }
});

// update status
export const updatePrintStatus = createAsyncThunk<
  ApiSuccess<PrintJob>,
  { id: string; status: string; rejectedReason?: string }
>("print/updateStatus", async ({ id, ...payload }, { rejectWithValue }) => {
  try {
    const { data } = await api.put<ApiSuccess<PrintJob>>(`/print/${id}/status`, payload);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || { message: "Failed to update status" });
  }
});

// mark completed
export const markPrintCompleted = createAsyncThunk<ApiSuccess<PrintJob>, string>(
  "print/markCompleted",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.put<ApiSuccess<PrintJob>>(`/print/${id}/complete`);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: "Failed to mark completed" });
    }
  }
);
