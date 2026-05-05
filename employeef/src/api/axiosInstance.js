import axios from "axios";
import Cookies from "js-cookie";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// REQUEST
axiosInstance.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// RESPONSE
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLoginPage = globalThis.location.pathname === "/login";

    if (status === 401) {
      Cookies.remove("user");
      if (!isLoginPage) {
        globalThis.location.href = "/login";
      }
    }

    if (status === 403 && !isLoginPage) {
      globalThis.location.href = "/unauthorized";
    }

    if (status >= 500) {
      console.error("Server error:", error.response?.data?.message);
    }

    if (!error.response) {
      console.error("Network error - is the backend running?");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;