// =============================
// features/report/reportThunks.ts
// Async actions for admin reports
// =============================
import { createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "@/lib/axios";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

interface ReportFilters {
  dateFrom?: string;
  dateTo?: string;
  reportType: "job_summary" | "revenue" | "performance" | "inventory";
}

// Generate report
export const generateReport = createAsyncThunk<ApiResponse<any>, ReportFilters>(
  "report/generateReport",
  async (filters, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiResponse<any>>("/reports", {
        params: filters,
      });
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);
