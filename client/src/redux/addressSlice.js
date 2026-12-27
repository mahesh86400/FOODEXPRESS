import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createAddress,
  deleteAddress,
  fetchAddresses,
  setDefaultAddress,
  updateAddress,
} from '../services/addressService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to update addresses.';
}

export const loadAddresses = createAsyncThunk(
  'address/load',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAddresses();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const addAddress = createAsyncThunk(
  'address/add',
  async (addressData, { rejectWithValue }) => {
    try {
      return await createAddress(addressData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const editAddress = createAsyncThunk(
  'address/edit',
  async ({ addressId, addressData }, { rejectWithValue }) => {
    try {
      return await updateAddress(addressId, addressData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const removeAddress = createAsyncThunk(
  'address/remove',
  async (addressId, { rejectWithValue }) => {
    try {
      await deleteAddress(addressId);
      return addressId;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const makeAddressDefault = createAsyncThunk(
  'address/default',
  async (addressId, { rejectWithValue }) => {
    try {
      return await setDefaultAddress(addressId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const addressSlice = createSlice({
  name: 'address',
  initialState: {
    addresses: [],
    loading: false,
    loaded: false,
    error: '',
  },
  reducers: {
    clearAddressError(state) {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadAddresses.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loadAddresses.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.addresses = action.payload;
      })
      .addCase(loadAddresses.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload;
      })
      .addCase(addAddress.fulfilled, (state, action) => {
        if (action.payload.isDefault) {
          state.addresses = state.addresses.map((address) => ({
            ...address,
            isDefault: false,
          }));
        }
        state.addresses.push(action.payload);
      })
      .addCase(editAddress.fulfilled, (state, action) => {
        if (action.payload.isDefault) {
          state.addresses = state.addresses.map((address) => ({
            ...address,
            isDefault: false,
          }));
        }
        const index = state.addresses.findIndex(
          (address) => address._id === action.payload._id,
        );
        if (index >= 0) {
          state.addresses[index] = action.payload;
        }
      })
      .addCase(removeAddress.fulfilled, (state, action) => {
        state.addresses = state.addresses.filter(
          (address) => address._id !== action.payload,
        );
      })
      .addCase(makeAddressDefault.fulfilled, (state, action) => {
        state.addresses = state.addresses.map((address) => ({
          ...address,
          isDefault: address._id === action.payload._id,
        }));
      })
      .addMatcher(
        (action) =>
          action.type.startsWith('address/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearAddressError } = addressSlice.actions;
export default addressSlice.reducer;

