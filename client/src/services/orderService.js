import api from './api';

export async function createOrder(orderData) {
  const response = await api.post('/orders', orderData);
  return response.data;
}

export async function verifyOrderPayment(paymentData) {
  const response = await api.post('/orders/verify-payment', paymentData);
  return response.data.order;
}

export async function fetchMyOrders() {
  const response = await api.get('/orders');
  return response.data.orders;
}

export async function fetchOrderById(orderId) {
  const response = await api.get(`/orders/${orderId}`);
  return response.data.order;
}

