import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});

export const getOverview = () => api.get("/stats/overview").then((r) => r.data);
export const getByUser = () => api.get("/stats/by-user").then((r) => r.data);
export const getTimeline = () => api.get("/stats/timeline").then((r) => r.data);

export const listEmails = (params) => api.get("/emails", { params }).then((r) => r.data);
export const getEmail = (id) => api.get(`/emails/${id}`).then((r) => r.data);

export const uploadCsv = (file) => {
  const form = new FormData();
  form.append("file", file);
  return api.post("/upload/csv", form).then((r) => r.data);
};

export const uploadEml = (files) => {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  return api.post("/upload/eml", form).then((r) => r.data);
};

export const runAnalysis = (limit) =>
  api.post("/analysis/run", null, { params: limit ? { limit } : {} }).then((r) => r.data);
export const getAnalysisStatus = () => api.get("/analysis/status").then((r) => r.data);

export const sendChatMessage = (message, history) =>
  api.post("/chat", { message, history }).then((r) => r.data);

export default api;
