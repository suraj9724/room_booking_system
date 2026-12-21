import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  config.headers.Accept = "application/json";
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<{ message?: string }>(error)) {
      return Promise.reject(
        new Error(
          error.response?.data?.message ?? error.message ?? "Request failed",
        ),
      );
    }
    return Promise.reject(error);
  },
);
