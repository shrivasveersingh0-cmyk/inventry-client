import { createSlice } from "@reduxjs/toolkit";
import { createEnquiry, fetchEnquiries, fetchEnquiryById, updateEnquiry } from "./enquiryThunks";

interface EnquiryState {
  enquiries: any[];
  selectedEnquiry: any | null;
  OnlyId: any | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: EnquiryState = {
  enquiries: [],
  selectedEnquiry: null,
  OnlyId: null,
  status: "idle",
  error: null,
};

const enquirySlice = createSlice({
  name: "enquiries",
  initialState,
  reducers: {
    clearEnquiryError(state) {
      state.error = null;
    },
    clearSelectedEnquiry(state) {
      state.selectedEnquiry = null;
    },
    setSelectedEnquiry(state, action) {
      state.selectedEnquiry = action.payload; 
    },
    setOnlyId(state, action) {
      state.OnlyId = action.payload; 
    },
  },
  extraReducers: (builder) => {
    builder
      // Create
      .addCase(createEnquiry.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createEnquiry.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.enquiry) {
          state.enquiries.unshift(action.payload.enquiry);
        }
      })
      .addCase(createEnquiry.rejected, (state, action: any) => {
        state.status = "failed";
        state.error = action.payload?.message || "Failed to create enquiry";
      })

      // Fetch all
      .addCase(fetchEnquiries.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchEnquiries.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.enquiries = action.payload.enquiries || [];
      })
      .addCase(fetchEnquiries.rejected, (state, action: any) => {
        state.status = "failed";
        state.error = action.payload?.message || "Failed to fetch enquiries";
      })

      // Fetch one
      .addCase(fetchEnquiryById.fulfilled, (state, action) => {
        state.selectedEnquiry = action.payload.enquiry || null;
      })

      // Update
      .addCase(updateEnquiry.fulfilled, (state, action) => {
        if (action.payload.enquiry) {
          const index = state.enquiries.findIndex(e => e._id === action.payload.enquiry?._id);
          if (index !== -1) {
            state.enquiries[index] = action.payload.enquiry;
          }
        }
      });
  },
});

export const { clearEnquiryError, clearSelectedEnquiry ,setSelectedEnquiry,setOnlyId } = enquirySlice.actions;
export default enquirySlice.reducer;
