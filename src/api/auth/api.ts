import axios from "axios";
import { logout } from "./authService";
// authService — утилита для работы с токенами (может хранить в памяти или cookie)

const api = axios.create({
  baseURL: "https://test-api.akinda.io/api/v1",
});

// 🔹 добавляем accessToken в каждый запрос
// api.interceptors.request.use(
//   (config) => {
//     const token = getAccessToken();
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // 🔹 обработка ошибок и обновление accessToken
// let failedQueue: {
//   // eslint-disable-next-line @typescript-eslint/no-explicit-any
//   reject: (error: any) => void;
//   resolve: (token: string) => void;
// }[] = [];

// const processQueue = (
//   // eslint-disable-next-line @typescript-eslint/no-explicit-any
//   error: { reject: (error: any) => void; resolve: (token: string) => void },
//   token: string | null = null
// ) => {
//   failedQueue.forEach((prom) => {
//     if (error) {
//       prom.reject(error);
//     } else if (token) {
//       prom.resolve(token);
//     }
//   });

//   failedQueue = [];
// };

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // если токен истёк (401)
    if (error.response?.status === 401 && !originalRequest._retry) {
      logout();
    }
  }
);

export default api;
