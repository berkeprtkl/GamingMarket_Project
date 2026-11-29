import api from "../api/axios";

export async function createOrderApi(payload) {
  const res = await api.post("/orders", payload);
  return res.data;
}

export async function getMyOrdersApi() {
  const res = await api.get("/orders/my");
  return res.data;
}

export async function trackOrderApi(orderNumber) {
  const res = await api.get(`/orders/track/${encodeURIComponent(orderNumber.trim())}`);
  return res.data;
}

export async function validateCouponApi(code, subtotal) {
  const res = await api.get("/coupons/validate", {
    params: { code: code.trim(), subtotal },
  });
  return res.data;
}

export async function cancelOrderApi(orderId, reason) {
  const res = await api.post(`/orders/${orderId}/cancel`, { reason });
  return res.data;
}
