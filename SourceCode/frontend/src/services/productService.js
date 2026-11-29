import api from "../api/axios";

export async function getAllProducts() {
  const res = await api.get("/products");
  return res.data;
}

export async function searchProducts(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== ""
    )
  );
  const res = await api.get("/products/search", { params: cleanParams });
  return res.data;
}

export async function getFeaturedProducts() {
  const res = await api.get("/products/featured");
  return res.data;
}

export async function getProductById(id) {
  const res = await api.get(`/products/${id}`);
  return res.data;
}

export async function getProductsByCategory(category, sub) {
  const params = {};
  if (sub) params.sub = sub;
  const res = await api.get(`/products/category/${category}`, { params });
  return res.data;
}

export async function getBrands() {
  const res = await api.get("/products/brands");
  return res.data;
}

export async function getCategories() {
  const res = await api.get("/products/categories");
  return res.data;
}
