// =============================
// features/print/printSlice.ts
// Redux slice storing print jobs
// =============================
import { createSlice } from "@reduxjs/toolkit";
import {
  assignPrintJob,
  fetchPrintJobs,
  fetchPrintJobById,
  updatePrintProgress,
  uploadSample,
  updatePrintStatus,
  markPrintCompleted,
} from "./printThunks";
import { PrintJob } from "./printThunks";

interface PrintState {
  jobs: PrintJob[];
  selectedJob: PrintJob | null;
  counts: { _id: string; count: number }[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: PrintState = {
  jobs: [],
  selectedJob: null,
  counts: [],
  status: "idle",
  error: null,
};

const printSlice = createSlice({
  name: "print",
  initialState,
  reducers: {
    clearPrintError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // assign
      .addCase(assignPrintJob.pending, (state) => {
        state.status = "loading";
      })
      .addCase(assignPrintJob.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.printJob) {
          state.jobs.unshift(action.payload.printJob);
        }
      })
      .addCase(assignPrintJob.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as any)?.message ?? "Assign failed";
      })
      // fetch all
      .addCase(fetchPrintJobs.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchPrintJobs.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.jobs = action.payload.printJobs || [];
        state.counts = action.payload.counts || [];
      })
      .addCase(fetchPrintJobs.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as any)?.message ?? "Fetch failed";
      })
      // fetch by id
      .addCase(fetchPrintJobById.fulfilled, (state, action) => {
        state.selectedJob = action.payload.job || null;
      })
      // update progress
      .addCase(updatePrintProgress.fulfilled, (state, action) => {
        state.selectedJob = action.payload.job || state.selectedJob;
      })
      // upload sample
      .addCase(uploadSample.fulfilled, (state, action) => {
        state.selectedJob = action.payload.job || state.selectedJob;
      })
      // update status
      .addCase(updatePrintStatus.fulfilled, (state, action) => {
        state.selectedJob = action.payload.job || state.selectedJob;
      })
      // mark completed
      .addCase(markPrintCompleted.fulfilled, (state, action) => {
        state.selectedJob = action.payload.job || state.selectedJob;
      });
  },
});

export const { clearPrintError } = printSlice.actions;
export default printSlice.reducer;
