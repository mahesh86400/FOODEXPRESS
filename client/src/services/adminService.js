import api from './api';

export async function fetchDashboardStats() {
  const response = await api.get('/admin/dashboard');
  return response.data.stats;
}

export async function fetchAdminUsers(role) {
  const response = await api.get('/admin/users', { params: { role } });
  return response.data.users;
}

export async function setAdminUserStatus(userId, isActive) {
  const response = await api.patch(`/admin/users/${userId}/status`, {
    isActive,
  });
  return response.data.user;
}

export async function fetchAdminRestaurants() {
  const response = await api.get('/restaurants/admin/all');
  return response.data.restaurants;
}

export async function setRestaurantApproval(restaurantId, approvalStatus) {
  const response = await api.patch(
    `/restaurants/admin/${restaurantId}/approval`,
    { approvalStatus },
  );
  return response.data.restaurant;
}

export async function fetchAdminOrders() {
  const response = await api.get('/admin/orders');
  return response.data.orders;
}

export async function fetchDeliveryPartners() {
  const response = await api.get('/admin/delivery-partners');
  return response.data.partners;
}

export async function assignDeliveryPartner(orderId, deliveryPartnerId) {
  const response = await api.post(`/delivery/assign/${orderId}`, {
    deliveryPartnerId,
  });
  return response.data.delivery;
}

export async function fetchCoupons() {
  const response = await api.get('/admin/coupons');
  return response.data.coupons;
}

export async function createCoupon(couponData) {
  const response = await api.post('/admin/coupons', couponData);
  return response.data.coupon;
}

export async function deleteCoupon(couponId) {
  await api.delete(`/admin/coupons/${couponId}`);
}

