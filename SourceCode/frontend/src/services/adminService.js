import api from "../api/axios";

export async function getAdminStatsApi() {
  const res = await api.get("/admin/stats");
  return res.data;
}

export async function createProductApi(payload) {
  const res = await api.post("/admin/products", payload);
  return res.data;
}

export async function updateProductApi(id, payload) {
  const res = await api.put(`/admin/products/${id}`, payload);
  return res.data;
}

export async function deleteProductApi(id) {
  await api.delete(`/admin/products/${id}`);
}

export async function getAdminOrdersApi() {
  const res = await api.get("/admin/orders");
  return res.data;
}

export async function updateOrderStatusApi(id, status) {
  const res = await api.patch(`/admin/orders/${id}/status`, { status });
  return res.data;
}

export async function getAdminTicketsApi() {
  const res = await api.get("/admin/tickets");
  return res.data;
}

export async function updateTicketStatusApi(id, status) {
  const res = await api.patch(`/admin/tickets/${id}/status`, { status });
  return res.data;
}
