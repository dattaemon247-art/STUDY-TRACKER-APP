import axios from "axios";

export const TOKEN_KEY = "study_tracker_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
});

// Attach the bearer token to every outgoing request, if we have one.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralised handling of expired/invalid sessions: the API returns 401
// whenever the token is missing, expired, or otherwise invalid.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Pulls a human-readable message out of a FastAPI error response.
// FastAPI validation errors come back as detail: [{msg, loc, ...}, ...],
// while most of this app's own errors are detail: "some string".
export function getErrorMessage(error, fallback = "Something went wrong.") {
  const detail = error?.response?.data?.detail;
  if (!detail) return error?.message || fallback;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => d.msg || JSON.stringify(d))
      .join(" ");
  }
  return fallback;
}

export default api;
