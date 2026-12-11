import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  timeout: 5000,
});

// Attach JWT token automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle auth errors globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("token");

      const publicRoutes = [
        "/",
        "/home",
        "/login",
        "/register",
      ];

      const currentPath = window.location.pathname;

      if (!publicRoutes.includes(currentPath)) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(err);
  }
);

export default API;