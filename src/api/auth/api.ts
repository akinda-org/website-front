import axios from "axios";
import { getAccessToken, logout } from "./authService";
import { getTabAccessToken, getTabTokenEnabled } from "./tabAccessTokenStore";

const api = axios.create({
  baseURL: "https://test-api.akinda.io/api/v1",
});

// 🔹 добавляем accessToken и X-Tab-Access-Token в каждый запрос
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (getTabTokenEnabled()) {
      const tabToken = getTabAccessToken();
      if (tabToken) {
        config.headers["X-Tab-Access-Token"] = tabToken;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// 🔹 обработка ошибок
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // если токен истёк (401) test
    if (error.response?.status === 401) {
      logout();
      // Уведомляем AuthProvider для синхронизации состояния и редиректа на /login
      window.dispatchEvent(new Event("auth:logout"));
    }

    return Promise.reject(error);
  },
);

export default api;
