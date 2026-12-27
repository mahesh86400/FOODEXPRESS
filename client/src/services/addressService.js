import api from './api';

export async function fetchAddresses() {
  const response = await api.get('/users/me/addresses');
  return response.data.addresses;
}

export async function createAddress(addressData) {
  const response = await api.post('/users/me/addresses', addressData);
  return response.data.address;
}

export async function updateAddress(addressId, addressData) {
  const response = await api.put(
    `/users/me/addresses/${addressId}`,
    addressData,
  );
  return response.data.address;
}

export async function deleteAddress(addressId) {
  await api.delete(`/users/me/addresses/${addressId}`);
}

export async function setDefaultAddress(addressId) {
  const response = await api.patch(
    `/users/me/addresses/${addressId}/default`,
  );
  return response.data.address;
}

