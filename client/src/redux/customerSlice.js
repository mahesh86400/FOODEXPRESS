import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchRestaurantFoods,
  searchFoods,
} from '../services/foodService';
import {
  fetchRestaurantById,
  fetchRestaurants,
} from '../services/restaurantService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to load this content.';
}

export const loadRestaurants = createAsyncThunk(
  'customer/loadRestaurants',
  async (params, { rejectWithValue }) => {
    try {
      return await fetchRestaurants(params);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const loadRestaurantDetails = createAsyncThunk(
  'customer/loadRestaurantDetails',
  async (restaurantId, { rejectWithValue }) => {
    try {
      const [restaurant, menuData] = await Promise.all([
        fetchRestaurantById(restaurantId),
        fetchRestaurantFoods(restaurantId),
      ]);
      return { restaurant, foods: menuData.foods };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const searchFoodItems = createAsyncThunk(
  'customer/searchFoodItems',
  async (params, { rejectWithValue }) => {
    try {
      return await searchFoods(params);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const customerSlice = createSlice({
  name: 'customer',
  initialState: {
    restaurants: [],
    pagination: null,
    restaurantLoading: false,
    restaurantError: '',
    selectedRestaurant: null,
    menu: [],
    detailsLoading: false,
    detailsError: '',
    foodSearchResults: [],
    foodSearchLoading: false,
    foodSearchError: '',
  },
  reducers: {
    clearSelectedRestaurant(state) {
      state.selectedRestaurant = null;
      state.menu = [];
      state.detailsError = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadRestaurants.pending, (state) => {
        state.restaurantLoading = true;
        state.restaurantError = '';
      })
      .addCase(loadRestaurants.fulfilled, (state, action) => {
        state.restaurantLoading = false;
        state.restaurants = action.payload.restaurants;
        state.pagination = action.payload.pagination;
      })
      .addCase(loadRestaurants.rejected, (state, action) => {
        state.restaurantLoading = false;
        state.restaurantError = action.payload;
      })
      .addCase(loadRestaurantDetails.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = '';
      })
      .addCase(loadRestaurantDetails.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedRestaurant = action.payload.restaurant;
        state.menu = action.payload.foods;
      })
      .addCase(loadRestaurantDetails.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError = action.payload;
      })
      .addCase(searchFoodItems.pending, (state) => {
        state.foodSearchLoading = true;
        state.foodSearchError = '';
      })
      .addCase(searchFoodItems.fulfilled, (state, action) => {
        state.foodSearchLoading = false;
        state.foodSearchResults = action.payload;
      })
      .addCase(searchFoodItems.rejected, (state, action) => {
        state.foodSearchLoading = false;
        state.foodSearchError = action.payload;
      });
  },
});

export const { clearSelectedRestaurant } = customerSlice.actions;
export default customerSlice.reducer;

