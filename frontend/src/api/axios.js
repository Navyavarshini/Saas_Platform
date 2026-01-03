import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json"
  }
});

/* =====================================================
   REQUEST INTERCEPTOR
   - Attach JWT token safely
===================================================== */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* =====================================================
   RESPONSE INTERCEPTOR
   - Handle expired / invalid token globally
===================================================== */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 🔴 Token expired / invalid
    if (error.response?.status === 401) {
      localStorage.removeItem("token");

      // Prevent infinite reload loop
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;