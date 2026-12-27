import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchRestaurantOrders,
  updateRestaurantOrderStatus,
} from '../services/restaurantOrderService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to update this order.';
}

export const loadRestaurantOrders = createAsyncThunk(
  'restaurantOrder/load',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRestaurantOrders();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const changeRestaurantOrderStatus = createAsyncThunk(
  'restaurantOrder/changeStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      return await updateRestaurantOrderStatus(orderId, status);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const restaurantOrderSlice = createSlice({
  name: 'restaurantOrder',
  initialState: {
    orders: [],
    stats: {
      totalOrders: 0,
      activeOrders: 0,
      completedOrders: 0,
      revenue: 0,
    },
    loading: false,
    loaded: false,
    error: '',
  },
  reducers: {
    clearRestaurantOrderError(state) {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadRestaurantOrders.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loadRestaurantOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.orders = action.payload.orders;
        state.stats = action.payload.stats;
      })
      .addCase(loadRestaurantOrders.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload;
      })
      .addCase(changeRestaurantOrderStatus.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(changeRestaurantOrderStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.orders.findIndex(
          (order) => order._id === action.payload._id,
        );
        if (index >= 0) {
          state.orders[index] = action.payload;
        }
      })
      .addCase(changeRestaurantOrderStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearRestaurantOrderError } = restaurantOrderSlice.actions;
export default restaurantOrderSlice.reducer;

