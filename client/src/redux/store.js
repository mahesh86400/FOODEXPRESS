import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import adminReducer from './adminSlice';
import addressReducer from './addressSlice';
import cartReducer from './cartSlice';
import customerReducer from './customerSlice';
import deliveryReducer from './deliverySlice';
import orderReducer from './orderSlice';
import reviewReducer from './reviewSlice';
import foodReducer from './foodSlice';
import restaurantReducer from './restaurantSlice';
import restaurantOrderReducer from './restaurantOrderSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    admin: adminReducer,
    address: addressReducer,
    cart: cartReducer,
    customer: customerReducer,
    delivery: deliveryReducer,
    order: orderReducer,
    review: reviewReducer,
    food: foodReducer,
    restaurant: restaurantReducer,
    restaurantOrder: restaurantOrderReducer,
  },
});

