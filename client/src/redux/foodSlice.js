import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createFood,
  deleteFood,
  fetchMyFoods,
  toggleFoodAvailability,
  updateFood,
  uploadFoodImage,
} from '../services/foodService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to update food items.';
}

export const loadMyFoods = createAsyncThunk(
  'food/loadMy',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchMyFoods();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const saveFood = createAsyncThunk(
  'food/save',
  async ({ foodId, foodData }, { rejectWithValue }) => {
    try {
      if (foodId) {
        return await updateFood(foodId, foodData);
      }

      return await createFood(foodData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const removeFood = createAsyncThunk(
  'food/remove',
  async (foodId, { rejectWithValue }) => {
    try {
      await deleteFood(foodId);
      return foodId;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const changeAvailability = createAsyncThunk(
  'food/changeAvailability',
  async ({ foodId, isAvailable }, { rejectWithValue }) => {
    try {
      return await toggleFoodAvailability(foodId, isAvailable);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const uploadImage = createAsyncThunk(
  'food/uploadImage',
  async ({ foodId, file }, { rejectWithValue }) => {
    try {
      return await uploadFoodImage(foodId, file);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const foodSlice = createSlice({
  name: 'food',
  initialState: {
    foods: [],
    loading: false,
    loaded: false,
    error: '',
  },
  reducers: {
    clearFoodError(state) {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadMyFoods.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loadMyFoods.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.foods = action.payload;
      })
      .addCase(loadMyFoods.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload;
      })
      .addCase(saveFood.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(saveFood.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.foods.findIndex(
          (food) => food._id === action.payload._id,
        );
        if (index >= 0) {
          state.foods[index] = action.payload;
        } else {
          state.foods.push(action.payload);
        }
      })
      .addCase(saveFood.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(removeFood.fulfilled, (state, action) => {
        state.foods = state.foods.filter((food) => food._id !== action.payload);
      })
      .addCase(removeFood.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(changeAvailability.fulfilled, (state, action) => {
        const index = state.foods.findIndex(
          (food) => food._id === action.payload._id,
        );
        if (index >= 0) {
          state.foods[index] = action.payload;
        }
      })
      .addCase(changeAvailability.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(uploadImage.fulfilled, (state, action) => {
        const index = state.foods.findIndex(
          (food) => food._id === action.payload._id,
        );
        if (index >= 0) {
          state.foods[index] = action.payload;
        }
      })
      .addCase(uploadImage.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearFoodError } = foodSlice.actions;
export default foodSlice.reducer;

