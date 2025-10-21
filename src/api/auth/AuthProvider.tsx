import { createContext, useContext, useEffect, useState } from "react";
import api from "./api";
import { getAccessToken, setAccessToken, logout } from "./authService";
import type { User, UserDetails } from "../../type";
import type {
  RegisterRequest,
  AuthResponseRegister,
  VerifyEmailRequest,
} from "../services/auth.type";

type AuthContextType = {
  user: (User & UserDetails) | null;
  token: string | null;
  login: (login: string, password: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<AuthResponseRegister>;
  verifyEmail: (data: VerifyEmailRequest) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  // Инициализация user из localStorage, если есть
  const [user, setUser] = useState<(User & UserDetails) | null>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [token, setTokenState] = useState<string | null>(getAccessToken());

  // Синхронизация user с localStorage при изменении user
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  // при монтировании попробуем подтянуть пользователя
  useEffect(() => {
    if (token) {
      // user?.id предпочтительнее, если нет - пробуем user?.user?.id
      const userId = user?.id || user?.user?.id;
      if (userId) {
        api
          .get(`/users/${userId}/details`)
          .then((res) => {
            setUser(res.data.data);
            localStorage.setItem("user", JSON.stringify(res.data.data));
          })
          .catch(() => {
            logout();
            setUser(null);
            setTokenState(null);
          });
      }
    }
  }, [token]);

  const login = async (login: string, password: string) => {
    const res = await api.post("/auth/login", { login, password });

    const { user } = res.data.data;
    const { token } = res.data.data.session;

    if (token && user) {
      setAccessToken(token);
      setTokenState(token);
      setUser(user);
      // user будет синхронизирован с localStorage через useEffect
    }
  };

  const register = async (data: RegisterRequest) => {
    // Регистрация только отправляет данные и возвращает success
    // Токен и user данные будут получены после верификации email
    const res = await api.post<AuthResponseRegister>("/auth/register", data);
    return res.data;
  };

  const verifyEmail = async (data: VerifyEmailRequest) => {
    try {
      const res = await api.post("/auth/verify-email", data);

      // API может вернуть { user, session } или { data: { user, session } }
      const responseData = res.data.user ? res.data : res.data.data;
      const { user: apiUser, session } = responseData;
      const accessToken = session?.token;

      if (!accessToken) {
        console.error("No access token in response");
        throw new Error("Invalid response: missing access token");
      }

      if (!apiUser) {
        console.error("No user data in response");
        throw new Error("Invalid response: missing user data");
      }

      console.log("Verify email successful, setting auth data:", {
        token: accessToken.substring(0, 20) + "...",
        userId: apiUser.id,
        email: apiUser.email,
      });

      setAccessToken(accessToken);
      setTokenState(accessToken);

      // Convert API user to our expected User type
      const convertedUser: User = {
        ...apiUser,
        birth_date: apiUser.birth_date || "",
        company: apiUser.company || "",
        email_verified: apiUser.email_verified || false,
        failed_login_attempts: apiUser.failed_login_attempts || 0,
        linkedin: apiUser.linkedin || "",
        locked_until: apiUser.locked_until || "",
        note: apiUser.note || "",
        password_changed_at: apiUser.password_changed_at || "",
        pinfl: apiUser.pinfl || "",
        twitter: apiUser.twitter || "",
        two_factor_enabled: apiUser.two_factor_enabled || false,
        website: apiUser.website || "",
        role: {
          id: apiUser.role_id || "",
          name: "",
          client_type_id: apiUser.client_type_id || "",
          created_at: "",
          updated_at: "",
        },
      };

      // Create User & UserDetails structure
      const userWithDetails: User & UserDetails = {
        ...convertedUser,
        user: convertedUser,
        role: convertedUser.role,
      };

      setUser(userWithDetails);
      console.log("User data set successfully in AuthProvider");
      // user будет синхронизирован с localStorage через useEffect
    } catch (error) {
      console.error("Verify email error in AuthProvider:", error);
      throw error; // Пробрасываем ошибку дальше
    }
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    setTokenState(null);
    // user будет удалён из localStorage через useEffect
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        verifyEmail,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
