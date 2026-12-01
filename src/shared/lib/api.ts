// src/shared/lib/api.ts
import axios from "axios";
import { getApiErrorStatus } from "@/shared/lib/apiError";
import { useUserStore } from "@/shared/stores/user-store";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export const projectServiceApi = axios.create({
  baseURL: import.meta.env.VITE_PROJECT_SERVICE_URL || "/project-api",
});

export const documentServiceApi = axios.create({
  baseURL: import.meta.env.VITE_DOCUMENT_SERVICE_URL || "/document-api",
});

export const runServiceApi = axios.create({
  baseURL: import.meta.env.VITE_RUN_SERVICE_URL || "/run-api",
});

export const dashboardServiceApi = axios.create({
  baseURL: import.meta.env.VITE_DASHBOARD_SERVICE_URL || "/dashboard-api",
});

// dashboard-service only answers signed-in tenant users: send their token and
// end the session when the service rejects it.
dashboardServiceApi.interceptors.request.use((cfg) => {
  const token = useUserStore.getState().token;
  if (token) cfg.headers.set("Authorization", `Bearer ${token}`);
  return cfg;
});
dashboardServiceApi.interceptors.response.use(undefined, (error) => {
  if (getApiErrorStatus(error) === 401) useUserStore.getState().logout();
  return Promise.reject(error);
});

export const authServiceApi = axios.create({
  baseURL: import.meta.env.VITE_AUTH_SERVICE_URL || "/auth-api",
});

export const backendServiceApi = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_SERVICE_URL || "/backend-api",
});

// M10 BrowseEmAll service (live testing, compare, visual, analytics, recorder, Selenium Grid).
// Defaults to the Vite proxy so WebSocket streams share the frontend origin.
export const BEA_BASE_URL: string = (import.meta.env.VITE_BEA_SERVICE_URL || "/bea-api").replace(/\/+$/, "");

export const browseEmAllApi = axios.create({ baseURL: BEA_BASE_URL });