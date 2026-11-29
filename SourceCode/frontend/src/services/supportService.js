import api from "../api/axios";

export async function createSupportTicketApi(payload) {
  const res = await api.post("/support", payload);
  return res.data;
}

export async function getMySupportTicketsApi() {
  const res = await api.get("/support/my");
  return res.data;
}
