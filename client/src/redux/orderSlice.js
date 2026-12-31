import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createOrder,
  fetchMyOrders,
  fetchOrderById,
} from '../services/orderService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to process your order.';
}

export const placeOrder = createAsyncThunk(
  'order/place',
  async (orderData, { rejectWithValue }) => {
    try {
      return await createOrder(orderData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const loadOrders = createAsyncThunk(
  'order/load',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchMyOrders();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const loadOrderById = createAsyncThunk(
  'order/loadById',
  async (orderId, { rejectWithValue }) => {
    try {
      return await fetchOrderById(orderId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    orders: [],
    currentOrder: null,
    selectedOrder: null,
    loading: false,
    loaded: false,
    error: '',
  },
  reducers: {
    clearCurrentOrder(state) {
      state.currentOrder = null;
    },
    clearSelectedOrder(state) {
      state.selectedOrder = null;
      state.error = '';
    },
    markOrdersStale(state) {
      state.loaded = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload.order;
        state.loaded = false;
        if (action.payload.order?._id && !action.payload.razorpayOrderId) {
          const exists = state.orders.some(
            (order) => order._id === action.payload.order._id,
          );
          if (!exists) {
            state.orders.unshift(action.payload.order);
          }
        }
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loadOrders.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loadOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.orders = action.payload;
      })
      .addCase(loadOrders.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload;
      })
      .addCase(loadOrderById.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loadOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(loadOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentOrder, clearSelectedOrder, markOrdersStale } = orderSlice.actions;
export default orderSlice.reducer;

