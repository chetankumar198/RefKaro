import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true, // ✅ REQUIRED FOR COOKIE AUTH
  timeout: 10000,
});

/* =========================
   RESPONSE INTERCEPTOR
========================= */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      console.error("Network error:", error);
      alert("Network error. Please check your connection.");
      return Promise.reject(error);
    }

    const status = error.response.status;

    // Session expired
    if (status === 401) {
      const publicPaths = ["/login", "/otp"];

      if (!publicPaths.includes(window.location.pathname)) {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;
