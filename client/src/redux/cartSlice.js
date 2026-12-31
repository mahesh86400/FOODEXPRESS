import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  addCartItem,
  clearCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from '../services/cartService';
import { placeOrder } from './orderSlice';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to update your cart.';
}

export const loadCart = createAsyncThunk(
  'cart/load',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCart();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const addToCart = createAsyncThunk(
  'cart/add',
  async ({ foodId, quantity }, { rejectWithValue }) => {
    try {
      return await addCartItem(foodId, quantity);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const changeCartQuantity = createAsyncThunk(
  'cart/changeQuantity',
  async ({ foodId, quantity }, { rejectWithValue }) => {
    try {
      return await updateCartItem(foodId, quantity);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const removeFromCart = createAsyncThunk(
  'cart/remove',
  async (foodId, { rejectWithValue }) => {
    try {
      return await removeCartItem(foodId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const emptyCart = createAsyncThunk(
  'cart/empty',
  async (_, { rejectWithValue }) => {
    try {
      await clearCart();
      return null;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cart: null,
    loading: false,
    loaded: false,
    error: '',
    addingFoodId: null,
  },
  reducers: {
    clearCartError(state) {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCart.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loadCart.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.cart = action.payload;
      })
      .addCase(loadCart.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload;
      })
      .addCase(addToCart.pending, (state, action) => {
        state.loading = true;
        state.error = '';
        state.addingFoodId = action.meta.arg.foodId;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
        state.addingFoodId = null;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.addingFoodId = null;
      })
      .addCase(changeCartQuantity.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(changeCartQuantity.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(changeCartQuantity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(removeFromCart.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(emptyCart.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(emptyCart.fulfilled, (state) => {
        state.loading = false;
        state.cart = null;
      })
      .addCase(emptyCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        if (!action.payload.razorpayOrderId) {
          state.cart = null;
        }
      });
  },
});

export const { clearCartError } = cartSlice.actions;
export default cartSlice.reducer;

