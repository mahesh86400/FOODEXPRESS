import api from './api';

export async function fetchMyDeliveries() {
  const response = await api.get('/delivery/my');
  return response.data;
}

export async function updatePickup(deliveryId) {
  const response = await api.patch(`/delivery/${deliveryId}/pickup`);
  return response.data.delivery;
}

export async function updateOutForDelivery(deliveryId) {
  const response = await api.patch(
    `/delivery/${deliveryId}/out-for-delivery`,
  );
  return response.data.delivery;
}

export async function updateDelivered(deliveryId) {
  const response = await api.patch(`/delivery/${deliveryId}/deliver`);
  return response.data.delivery;
}

