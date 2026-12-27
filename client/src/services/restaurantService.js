import api from './api';

export async function fetchMyRestaurant() {
  try {
    const response = await api.get('/restaurants/my');
    return response.data.restaurant;
  } catch (error) {
    if (error.response?.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function createRestaurant(restaurantData) {
  const response = await api.post('/restaurants/my', restaurantData);
  return response.data.restaurant;
}

export async function updateRestaurant(restaurantData) {
  const response = await api.put('/restaurants/my', restaurantData);
  return response.data.restaurant;
}

export async function uploadRestaurantImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  const response = await api.patch('/restaurants/my/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.restaurant;
}

export async function fetchRestaurants(params) {
  const response = await api.get('/restaurants', { params });
  return response.data;
}

export async function fetchRestaurantById(restaurantId) {
  const response = await api.get(`/restaurants/${restaurantId}`);
  return response.data.restaurant;
}

