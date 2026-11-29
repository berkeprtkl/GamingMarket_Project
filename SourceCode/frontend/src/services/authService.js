import api from "../api/axios";

export async function loginApi(email, password) {
  const res = await api.post("/auth/login", { email, password });
  return res.data;
}

export async function adminLoginApi(email, password, accessKey) {
  const res = await api.post("/auth/admin-login", { email, password, accessKey });
  return res.data;
}

export async function registerApi(fullName, email, phone, password) {
  const res = await api.post("/auth/register", { fullName, email, phone, password });
  return res.data;
}

export async function forgotPasswordApi(email) {
  const res = await api.post("/auth/forgot-password", { email });
  return res.data;
}

export async function getMeApi() {
  const res = await api.get("/auth/me");
  return res.data;
}

export async function updateProfileApi(payload) {
  const res = await api.put("/auth/me", payload);
  return res.data;
}
