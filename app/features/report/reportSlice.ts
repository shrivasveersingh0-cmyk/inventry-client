// =============================
// features/report/reportSlice.ts
// Redux slice for reports
// =============================
import { createSlice } from "@reduxjs/toolkit";
import { generateReport } from "./reportThunks";

export interface ReportState {
  data: any | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: ReportState = {
  data: null,
  status: "idle",
  error: null,
};

const reportSlice = createSlice({
  name: "report",
  initialState,
  reducers: {
    clearReport(state) {
      state.data = null;
      state.error = null;
      state.status = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateReport.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(generateReport.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload.data;
      })
      .addCase(generateReport.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as any)?.message || "Report generation failed";
      });
  },
});

export const { clearReport } = reportSlice.actions;
export default reportSlice.reducer;
