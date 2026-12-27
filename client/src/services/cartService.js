import api from './api';

export async function fetchCart() {
  const response = await api.get('/cart');
  return response.data.cart;
}

export async function addCartItem(foodId, quantity = 1) {
  const response = await api.post('/cart/items', { foodId, quantity });
  return response.data.cart;
}

export async function updateCartItem(foodId, quantity) {
  const response = await api.patch(`/cart/items/${foodId}`, { quantity });
  return response.data.cart;
}

export async function removeCartItem(foodId) {
  const response = await api.delete(`/cart/items/${foodId}`);
  return response.data.cart;
}

export async function clearCart() {
  await api.delete('/cart');
}

