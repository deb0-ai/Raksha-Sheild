import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

// Base Axios instance configured for Raksha Shield Backend
const apiClient = axios.create({
  baseURL: "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 seconds
});

// Request Interceptor: Attach JWT access token to every outbound request
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("rs_access_token") || sessionStorage.getItem("rs_access_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 Unauthorized globally
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && !error.config?.url?.includes("/auth/login")) {
      // Clear stale tokens and redirect to login
      [localStorage, sessionStorage].forEach((storage) => {
        storage.removeItem("rs_access_token");
        storage.removeItem("rs_refresh_token");
        storage.removeItem("rs_user");
        storage.removeItem("rs_remember_me");
        storage.removeItem("rs_token_expiry");
      });
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default apiClient;
