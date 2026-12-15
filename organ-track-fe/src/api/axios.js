import axios from "axios";
import { clearUserClientData } from "../utils/clearUserClientData";
import { isPublicNoAuthRedirectPath } from "../utils/publicPaths";

// Laravel API base. Set VITE_API_URL in organ-track-fe/.env (see .env.example).
// Default to localhost (not 127.0.0.1): the Google callback host must match, or the session is lost.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// The API host without "/api", for full-page links such as the Google redirect.
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

// Attach the saved login token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On these requests a 401 means wrong credentials, not an expired session.
const CREDENTIAL_ENDPOINTS = ["/login", "/register", "/auth/google/exchange", "/auth/google/complete"];

// A 401 anywhere else means the token is missing, expired or revoked:
// forget it and send the user to the login page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isCredentialRequest = CREDENTIAL_ENDPOINTS.includes(error.config?.url);
    if (error.response?.status === 401 && !isCredentialRequest && !error.config?.skipAuthRedirect) {
      clearUserClientData();
      if (window.location.pathname !== "/login" && !isPublicNoAuthRedirectPath(window.location.pathname)) {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  },
);

export default api;
