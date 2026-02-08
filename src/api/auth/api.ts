import axios from "axios";
import { getAccessToken, logout } from "./authService";
// authService — утилита для работы с токенами (может хранить в памяти или cookie)

const api = axios.create({
  baseURL: "https://api.akinda.io/api/v1",
  // withCredentials: true,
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
  (error) => Promise.reject(error)
);

// 🔹 обработка ошибок
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // если токен истёк (401)
    if (error.response?.status === 401) {
      logout();
    }

    return Promise.reject(error);
  }
);

export default api;
