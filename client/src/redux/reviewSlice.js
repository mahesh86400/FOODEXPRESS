import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { createReview } from '../services/reviewService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to submit your review.';
}

export const submitReview = createAsyncThunk(
  'review/submit',
  async (reviewData, { rejectWithValue }) => {
    try {
      return await createReview(reviewData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const reviewSlice = createSlice({
  name: 'review',
  initialState: {
    review: null,
    loading: false,
    error: '',
  },
  reducers: {
    clearReview(state) {
      state.review = null;
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitReview.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(submitReview.fulfilled, (state, action) => {
        state.loading = false;
        state.review = action.payload;
      })
      .addCase(submitReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearReview } = reviewSlice.actions;
export default reviewSlice.reducer;

