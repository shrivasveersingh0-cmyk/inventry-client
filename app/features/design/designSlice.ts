import { createSlice } from "@reduxjs/toolkit";
import { createDesignJob, fetchDesignJobs, uploadDraft, updateDesignStatus ,fetchDesignJobById,addCommentToDesign} from "../design/designThunks";

interface DesignState {
  designs: any[];
  selectedDesign: any | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: DesignState = {
  designs: [],
  selectedDesign: null,
  status: "idle",
  error: null,
};

const designSlice = createSlice({
  name: "designs",
  initialState,
  reducers: {
    clearDesignError(state) {
      state.error = null;
    },
    clearSelectedDesign(state) {
      state.selectedDesign = null;
    },
    setSelectedDesign(state, action) {
      state.selectedDesign = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create design job
      .addCase(createDesignJob.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createDesignJob.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.designJob) {
          state.designs.unshift(action.payload.designJob);
        }
      })
      .addCase(createDesignJob.rejected, (state, action: any) => {
        state.status = "failed";
        state.error = action.payload?.message || "Failed to create design job";
      })

      // Fetch all
      .addCase(fetchDesignJobs.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchDesignJobs.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.designs = action.payload.designJobs || [];
      })
      .addCase(fetchDesignJobs.rejected, (state, action: any) => {
        state.status = "failed";
        state.error = action.payload?.message || "Failed to fetch designs";
      })

      // Upload draft
      .addCase(uploadDraft.fulfilled, (state, action) => {
        if (action.payload.designJob) {
          const index = state.designs.findIndex(d => d._id === action.payload.designJob._id);
          if (index !== -1) {
            state.designs[index] = action.payload.designJob;
          }
        }
      })

      // Update status
      .addCase(updateDesignStatus.fulfilled, (state, action) => {
        if (action.payload.designJob) {
          const index = state.designs.findIndex(d => d._id === action.payload.designJob._id);
          if (index !== -1) {
            state.designs[index] = action.payload.designJob;
          }
        }
      })
            // Fetch single design
      .addCase(fetchDesignJobById.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchDesignJobById.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.designJob) {
          state.selectedDesign = action.payload.designJob;
        }
      })
      .addCase(fetchDesignJobById.rejected, (state, action: any) => {
        state.status = "failed";
        state.error = action.payload?.message || "Failed to fetch design job";
      })
      // ✅ Comment add
    .addCase(addCommentToDesign.fulfilled, (state, action) => {
      if (action.payload.designJob) {
        const updatedJob = action.payload.designJob;

        // list me update karo
        const index = state.designs.findIndex(
          (d) => d._id === updatedJob._id
        );
        if (index !== -1) {
          state.designs[index] = updatedJob;
        }

        // agar selectedDesign wahi hai to usko bhi update karo
        if (state.selectedDesign?._id === updatedJob._id) {
          state.selectedDesign = updatedJob;
        }
      }
    })
    .addCase(addCommentToDesign.rejected, (state, action: any) => {
      state.error =
        action.payload?.message || "Failed to add comment";
    })

  },
});

export const { clearDesignError, clearSelectedDesign, setSelectedDesign } = designSlice.actions;
export default designSlice.reducer;
