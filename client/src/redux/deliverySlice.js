import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchMyDeliveries,
  updateDelivered,
  updateOutForDelivery,
  updatePickup,
} from '../services/deliveryService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to update this delivery.';
}

export const loadMyDeliveries = createAsyncThunk(
  'delivery/loadMy',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchMyDeliveries();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const changeDeliveryStatus = createAsyncThunk(
  'delivery/changeStatus',
  async ({ deliveryId, action }, { rejectWithValue }) => {
    try {
      if (action === 'pickup') {
        return await updatePickup(deliveryId);
      }
      if (action === 'out_for_delivery') {
        return await updateOutForDelivery(deliveryId);
      }
      return await updateDelivered(deliveryId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const deliverySlice = createSlice({
  name: 'delivery',
  initialState: {
    deliveries: [],
    stats: {
      totalDeliveries: 0,
      activeDeliveries: 0,
      completedDeliveries: 0,
      earnings: 0,
    },
    loading: false,
    loaded: false,
    error: '',
  },
  reducers: {
    clearDeliveryError(state) {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadMyDeliveries.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loadMyDeliveries.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.deliveries = action.payload.deliveries;
        state.stats = action.payload.stats;
      })
      .addCase(loadMyDeliveries.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload;
      })
      .addCase(changeDeliveryStatus.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(changeDeliveryStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.deliveries.findIndex(
          (delivery) => delivery._id === action.payload._id,
        );
        if (index >= 0) {
          state.deliveries[index] = action.payload;
        }
        const completed = state.deliveries.filter(
          (delivery) => delivery.status === 'delivered',
        );
        const active = state.deliveries.filter(
          (delivery) => delivery.status !== 'delivered',
        );
        state.stats = {
          totalDeliveries: state.deliveries.length,
          activeDeliveries: active.length,
          completedDeliveries: completed.length,
          earnings: completed.reduce(
            (total, delivery) => total + Number(delivery.earnings || 0),
            0,
          ),
        };
      })
      .addCase(changeDeliveryStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearDeliveryError } = deliverySlice.actions;
export default deliverySlice.reducer;

