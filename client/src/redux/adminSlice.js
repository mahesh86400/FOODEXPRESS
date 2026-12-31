import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  assignDeliveryPartner,
  createCoupon,
  deleteCoupon,
  fetchAdminOrders,
  fetchAdminRestaurants,
  fetchAdminUsers,
  fetchCoupons,
  fetchDashboardStats,
  fetchDeliveryPartners,
  setAdminUserStatus,
  setRestaurantApproval,
} from '../services/adminService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to load admin data.';
}

export const loadAdminData = createAsyncThunk(
  'admin/loadData',
  async (_, { rejectWithValue }) => {
    try {
      const [
        stats,
        customers,
        restaurantOwners,
        restaurants,
        orders,
        partners,
        coupons,
      ] = await Promise.all([
        fetchDashboardStats(),
        fetchAdminUsers('customer'),
        fetchAdminUsers('restaurant'),
        fetchAdminRestaurants(),
        fetchAdminOrders(),
        fetchDeliveryPartners(),
        fetchCoupons(),
      ]);
      return {
        stats,
        customers,
        restaurantOwners,
        restaurants,
        orders,
        partners,
        coupons,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const changeUserStatus = createAsyncThunk(
  'admin/changeUserStatus',
  async ({ userId, isActive }, { rejectWithValue }) => {
    try {
      return await setAdminUserStatus(userId, isActive);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const changeRestaurantApproval = createAsyncThunk(
  'admin/changeRestaurantApproval',
  async ({ restaurantId, approvalStatus }, { rejectWithValue }) => {
    try {
      return await setRestaurantApproval(restaurantId, approvalStatus);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const assignPartner = createAsyncThunk(
  'admin/assignPartner',
  async ({ orderId, partnerId }, { rejectWithValue }) => {
    try {
      return await assignDeliveryPartner(orderId, partnerId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const addCoupon = createAsyncThunk(
  'admin/addCoupon',
  async (couponData, { rejectWithValue }) => {
    try {
      return await createCoupon(couponData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const removeCoupon = createAsyncThunk(
  'admin/removeCoupon',
  async (couponId, { rejectWithValue }) => {
    try {
      await deleteCoupon(couponId);
      return couponId;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    stats: {},
    customers: [],
    restaurantOwners: [],
    restaurants: [],
    orders: [],
    partners: [],
    coupons: [],
    loading: false,
    loaded: false,
    error: '',
  },
  reducers: {
    clearAdminError(state) {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadAdminData.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loadAdminData.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        Object.assign(state, action.payload);
      })
      .addCase(loadAdminData.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload;
      })
      .addCase(changeUserStatus.fulfilled, (state, action) => {
        const index = state.customers.findIndex(
          (customer) => customer._id === action.payload._id,
        );
        if (index >= 0) {
          state.customers[index] = action.payload;
        }
        const partnerIndex = state.partners.findIndex(
          (partner) => partner._id === action.payload._id,
        );
        if (partnerIndex >= 0) {
          state.partners[partnerIndex] = action.payload;
        }
        const ownerIndex = state.restaurantOwners.findIndex(
          (owner) => owner._id === action.payload._id,
        );
        if (ownerIndex >= 0) {
          state.restaurantOwners[ownerIndex] = action.payload;
        }
      })
      .addCase(changeRestaurantApproval.fulfilled, (state, action) => {
        const index = state.restaurants.findIndex(
          (restaurant) => restaurant._id === action.payload._id,
        );
        if (index >= 0) {
          state.restaurants[index] = {
            ...state.restaurants[index],
            ...action.payload,
          };
        }
        state.stats.pendingRestaurants = state.restaurants.filter(
          (restaurant) =>
            restaurant.approvalStatus === 'pending' && restaurant.isActive !== false,
        ).length;
      })
      .addCase(assignPartner.fulfilled, (state, action) => {
        const orderId = action.payload.order;
        const partner = state.partners.find(
          (item) => item._id === action.payload.partner,
        );
        const index = state.orders.findIndex((order) => order._id === orderId);
        if (index >= 0) {
          state.orders[index].status = 'assigned';
          if (partner) {
            state.orders[index].deliveryPartner = {
              _id: partner._id,
              name: partner.name,
              phone: partner.phone,
            };
          }
        }
      })
      .addCase(addCoupon.fulfilled, (state, action) => {
        state.coupons.unshift(action.payload);
      })
      .addCase(removeCoupon.fulfilled, (state, action) => {
        const index = state.coupons.findIndex(
          (coupon) => coupon._id === action.payload,
        );
        if (index >= 0) {
          state.coupons[index].isActive = false;
        }
      })
      .addMatcher(
        (action) =>
          action.type.startsWith('admin/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;

