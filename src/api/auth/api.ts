import axios from "axios";
import { getAccessToken, logout } from "./authService";
import { getTabAccessToken } from "./tabAccessTokenStore";
// authService — утилита для работы с токенами (может хранить в памяти или cookie)

const api = axios.create({
  baseURL: "https://test-api.akinda.io/api/v1",
});

// 🔹 добавляем accessToken в каждый запрос
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const tabAccessToken = getTabAccessToken();
    const isTabAccessRequest = config.url?.startsWith("/tabs/");
    if (tabAccessToken && !isTabAccessRequest) {
      config.headers["X-Tab-Access-Token"] = tabAccessToken;
      console.debug("[TabAccess] X-Tab-Access-Token added to", config.method?.toUpperCase(), config.url);
    } else if (isTabAccessRequest) {
      console.debug("[TabAccess] Skipped token for trackTabAccess:", config.url);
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
