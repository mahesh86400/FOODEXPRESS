import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createRestaurant,
  fetchMyRestaurant,
  updateRestaurant,
  uploadRestaurantImage,
} from '../services/restaurantService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to save restaurant details.';
}

export const loadMyRestaurant = createAsyncThunk(
  'restaurant/loadMy',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchMyRestaurant();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const saveRestaurant = createAsyncThunk(
  'restaurant/save',
  async ({ restaurantData, isExisting }, { rejectWithValue }) => {
    try {
      if (isExisting) {
        return await updateRestaurant(restaurantData);
      }

      return await createRestaurant(restaurantData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const uploadImage = createAsyncThunk(
  'restaurant/uploadImage',
  async (file, { rejectWithValue }) => {
    try {
      return await uploadRestaurantImage(file);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const restaurantSlice = createSlice({
  name: 'restaurant',
  initialState: {
    restaurant: null,
    loading: false,
    loaded: false,
    error: '',
  },
  reducers: {
    clearRestaurantError(state) {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadMyRestaurant.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loadMyRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.restaurant = action.payload;
      })
      .addCase(loadMyRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload;
      })
      .addCase(saveRestaurant.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(saveRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.restaurant = action.payload;
      })
      .addCase(saveRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(uploadImage.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(uploadImage.fulfilled, (state, action) => {
        state.loading = false;
        state.restaurant = action.payload;
      })
      .addCase(uploadImage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearRestaurantError } = restaurantSlice.actions;
export default restaurantSlice.reducer;

