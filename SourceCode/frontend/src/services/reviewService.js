import api from "../api/axios";

export async function getProductReviewsApi(productId) {
  const res = await api.get(`/products/${productId}/reviews`);
  return res.data;
}

export async function createReviewApi(productId, rating, comment) {
  const res = await api.post(`/products/${productId}/reviews`, { rating, comment });
  return res.data;
}

export async function deleteReviewApi(reviewId) {
  await api.delete(`/reviews/${reviewId}`);
}
