import api from './api';

export async function fetchRestaurantOrders() {
  const response = await api.get('/restaurant-orders');
  return response.data;
}

export async function updateRestaurantOrderStatus(orderId, status) {
  const response = await api.patch(`/restaurant-orders/${orderId}/status`, {
    status,
  });
  return response.data.order;
}

