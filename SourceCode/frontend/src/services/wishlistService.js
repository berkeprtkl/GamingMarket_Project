import api from "../api/axios";

export async function getWishlistApi() {
  const res = await api.get("/wishlist");
  return res.data;
}

export async function addToWishlistApi(productId) {
  const res = await api.post(`/wishlist/${productId}`);
  return res.data;
}

export async function removeFromWishlistApi(productId) {
  const res = await api.delete(`/wishlist/${productId}`);
  return res.data;
}
