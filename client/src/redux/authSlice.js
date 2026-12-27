import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService';

function getErrorMessage(error) {
  return error.response?.data?.message || 'Something went wrong. Please try again.';
}

export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      return await registerUser(userData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return await loginUser(credentials);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const getMe = createAsyncThunk(
  'auth/getMe',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCurrentUser();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const savedToken = localStorage.getItem('foodexpress_token');

const initialState = {
  user: null,
  token: savedToken,
  loading: false,
  authChecked: !savedToken,
  error: '',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.authChecked = true;
      state.error = '';
      localStorage.removeItem('foodexpress_token');
    },
    clearError(state) {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.authChecked = true;
        localStorage.setItem('foodexpress_token', action.payload.token);
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.authChecked = true;
        localStorage.setItem('foodexpress_token', action.payload.token);
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(getMe.pending, (state) => {
        state.loading = true;
      })
      .addCase(getMe.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.authChecked = true;
      })
      .addCase(getMe.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.authChecked = true;
        localStorage.removeItem('foodexpress_token');
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;

