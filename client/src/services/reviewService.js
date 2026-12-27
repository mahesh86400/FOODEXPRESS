import api from './api';

export async function createReview(reviewData) {
  const response = await api.post('/reviews', reviewData);
  return response.data.review;
}

