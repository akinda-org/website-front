import axios from "axios";
import { getAccessToken, logout } from "./authService";
import { API_BASE_URL } from "../config";
// authService — утилита для работы с токенами (может хранить в памяти или cookie)

const api = axios.create({
  baseURL: API_BASE_URL,
});

// 🔹 добавляем accessToken в каждый запрос
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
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
    }

    return Promise.reject(error);
  },
);

export default api;
