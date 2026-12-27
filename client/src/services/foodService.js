import api from './api';

export async function fetchMyFoods() {
  const response = await api.get('/foods/my');
  return response.data.foods;
}

export async function createFood(foodData) {
  const response = await api.post('/foods/my', foodData);
  return response.data.food;
}

export async function updateFood(foodId, foodData) {
  const response = await api.put(`/foods/${foodId}`, foodData);
  return response.data.food;
}

export async function deleteFood(foodId) {
  await api.delete(`/foods/${foodId}`);
}

export async function toggleFoodAvailability(foodId, isAvailable) {
  const response = await api.patch(`/foods/${foodId}/availability`, {
    isAvailable,
  });
  return response.data.food;
}

export async function uploadFoodImage(foodId, file) {
  const formData = new FormData();
  formData.append('image', file);
  const response = await api.patch(`/foods/${foodId}/image`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.food;
}

export async function fetchRestaurantFoods(restaurantId) {
  const response = await api.get(`/foods/restaurant/${restaurantId}`);
  return response.data;
}

export async function searchFoods(params) {
  const response = await api.get('/foods/search', { params });
  return response.data.foods;
}

