import axios from "axios";
import { BASE_URL } from "./apiPaths";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isAuthRequest =
      requestUrl.includes("/api/auth/login") ||
      requestUrl.includes("/api/auth/register");

    if (error.response) {
      if (error.response.status === 401 && !isAuthRequest) {
        localStorage.removeItem("token");
        window.location.href = "/";
      } else if (error.response.status === 500) {
        console.error("Server Error:", error.response.data);
      }
    } else if (error.code === "ECONNABORTED") {
      console.error("Request timeout");
    } else {
      console.error("Network/Unknown Error:", error.message);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
