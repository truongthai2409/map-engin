import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";

// Tạo instance axios với base configuration
export const createAxiosInstance = (URL?: string): AxiosInstance => {
  const BASE_URL = URL ?? process.env.NEXT_PUBLIC_API_URL as string;
  const instance = axios.create({
    baseURL: BASE_URL,
    timeout: 30000, // 30 seconds timeout cho Google Maps API
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Request interceptor
  instance.interceptors.request.use(
    (config) => {
      // Add timestamp để tránh cache
      if (config.method === "get") {
        config.params = {
          ...config.params,
          _t: new Date().getTime(),
        };
      }

      // Log request (chỉ trong development)
      if (process.env.NODE_ENV === "development") {
        console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, {
          params: config.params,
          data: config.data,
        });
      }

      return config;
    },
    (error) => {
      console.error("[API] Request error:", error);
      return Promise.reject(error);
    }
  );

  // Response interceptor
  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    (error) => {
      // Xử lý lỗi global
      if (error.response?.status === 401) {
        // Redirect to login nếu unauthorized
        if (typeof window !== "undefined") {
          window.location.href = "/auth/signin";
        }
      }

      console.error("[API] Response error:", {
        status: error.response?.status,
        message: error.message,
        data: error.response?.data,
      });

      return Promise.reject(error);
    }
  );

  return instance;
};

// Tạo instance axios
const apiClient = createAxiosInstance();

// Helper functions cho các HTTP methods
export const HTTPClient = {
  get: <T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.get<T>(url, config),

  post: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.post<T>(url, data, config),

  put: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.put<T>(url, data, config),

  delete: <T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.delete<T>(url, config),

  patch: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => apiClient.patch<T>(url, data, config),
};

export default HTTPClient;
