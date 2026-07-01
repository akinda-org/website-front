import { createContext, useContext, useEffect, useState } from "react";
import api from "./api";
import { getAccessToken, setAccessToken, logout } from "./authService";
import type { User, UserDetails } from "../../type";
import type {
  RegisterRequest,
  AuthResponseRegister,
  LoginApiResponse,
  VerifyEmailRequest,
  User as AuthApiUser,
} from "../services/auth.type";
import {
  googleAuth as googleAuthApi,
  appleAuth as appleAuthApi,
  logoutUser as logoutUserApi,
} from "../services/auth.api";
import {
  getPushTokenFields,
  registerDeviceToken,
} from "./pushToken";
import {
  resetAmplitudeUser,
  setAmplitudeUserId,
  trackEvent,
} from "../../analytics/amplitude";
import { setAmplitudeUserRole } from "../../analytics/amplitudeTracking";

type AuthContextType = {
  user: (User & UserDetails) | null;
  token: string | null;
  login: (
    login: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<void>;
  register: (data: RegisterRequest) => Promise<AuthResponseRegister>;
  verifyEmail: (data: VerifyEmailRequest) => Promise<void>;
  googleAuth: (idToken: string) => Promise<void>;
  appleAuth: (idToken: string, rememberMe?: boolean) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

// Auth endpoints return a partial user shape; this normalizes it into the full
// User & UserDetails type used across the app. The subsequent /users/:id/details
// fetch will fill in the real role/client_type/features values.
function buildUserWithDetails(apiUser: AuthApiUser): User & UserDetails {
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

  return {
    ...convertedUser,
    user: convertedUser,
    role: convertedUser.role,
    client_type: {
      id: apiUser.client_type_id || "",
      name: "",
      created_at: "",
      updated_at: "",
    },
    has_pricing_plan: false,
    remaining_days: 0,
    features: {},
  };
}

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

  useEffect(() => {
    const userId = user?.id || user?.user?.id;
    setAmplitudeUserId(userId ? String(userId) : undefined);
    setAmplitudeUserRole(user?.role?.name);
  }, [user]);

  // Слушаем auth:logout (например, при 401 из api interceptor) для синхронизации состояния
  useEffect(() => {
    const handleAuthLogout = () => {
      trackEvent("User Signed Out", { reason: "session_expired" });
      resetAmplitudeUser();
      setUser(null);
      setTokenState(null);
    };
    window.addEventListener("auth:logout", handleAuthLogout);
    return () => window.removeEventListener("auth:logout", handleAuthLogout);
  }, []);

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
            // Session restored on app load: (re-)register the push token.
            void registerDeviceToken();
          })
          .catch(() => {
            logout();
            setUser(null);
            setTokenState(null);
          });
      }
    }
  }, [token]);

  const login = async (
    login: string,
    password: string,
    rememberMe = false
  ) => {
    const res = await api.post<LoginApiResponse>("/auth/login", {
      login,
      password,
      remember_me: rememberMe,
      ...getPushTokenFields(),
    });

    const body = res.data;

    if (body.success === false) {
      throw new Error(body.message || body.error || "");
    }

    const payload = body.data;
    const user = payload?.user;
    const token = payload?.session?.token;

    if (!token || !user) {
      throw new Error(body.message || body.error || "");
    }

    setAccessToken(token);
    setTokenState(token);
    setUser(buildUserWithDetails(user));
    trackEvent("User Signed In", { method: "email" });
    // Device-token registration is handled centrally by the token-change effect.
  };

  const register = async (data: RegisterRequest) => {
    // Регистрация только отправляет данные и возвращает success
    // Токен и user данные будут получены после верификации email
    const res = await api.post<AuthResponseRegister>("/auth/register", {
      ...data,
      ...getPushTokenFields(),
    });
    const body = res.data;

    if (body.success === false) {
      throw new Error(
        body.message || body.error || body.data?.message || "",
      );
    }

    return body;
  };

  const verifyEmail = async (data: VerifyEmailRequest) => {
    try {
      const res = await api.post("/auth/verify-email", data);

      // API может вернуть { user, session } или { data: { user, session } }
      const responseData = res.data.user ? res.data : res.data.data;
      console.log(responseData);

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

      setAccessToken(accessToken);
      setTokenState(accessToken);

      setUser(buildUserWithDetails(apiUser));
      trackEvent("User Signed Up", { method: "email" });
      // user будет синхронизирован с localStorage через useEffect
    } catch (error) {
      console.error("Verify email error in AuthProvider:", error);
      throw error; // Пробрасываем ошибку дальше
    }
  };

  const googleAuth = async (idToken: string) => {
    try {
      const response = await googleAuthApi({ id_token: idToken });
      const { user: apiUser, session } = response?.data;
      console.log(response);

      const accessToken = session?.token;

      if (!accessToken) {
        console.error("No access token in response");
        throw new Error("Invalid response: missing access token");
      }

      if (!apiUser) {
        console.error("No user data in response");
        throw new Error("Invalid response: missing user data");
      }

      setAccessToken(accessToken);
      setTokenState(accessToken);

      setUser(buildUserWithDetails(apiUser));
      trackEvent("User Signed In", { method: "google" });
      // user будет синхронизирован с localStorage через useEffect
    } catch (error) {
      console.error("Google auth error in AuthProvider:", error);
      throw error;
    }
  };

  const appleAuth = async (idToken: string, rememberMe = true) => {
    try {
      const response = await appleAuthApi({
        id_token: idToken,
        remember_me: rememberMe,
      });
      const { user: apiUser, session } = response?.data;

      const accessToken = session?.token;

      if (!accessToken) {
        console.error("No access token in response");
        throw new Error("Invalid response: missing access token");
      }

      if (!apiUser) {
        console.error("No user data in response");
        throw new Error("Invalid response: missing user data");
      }

      setAccessToken(accessToken);
      setTokenState(accessToken);

      setUser(buildUserWithDetails(apiUser));
      trackEvent("User Signed In", { method: "apple" });
    } catch (error) {
      console.error("Apple auth error in AuthProvider:", error);
      throw error;
    }
  };

  const handleLogout = () => {
    trackEvent("User Signed Out");
    resetAmplitudeUser();

    // Best-effort logout call carrying the FCM token so the backend can drop the
    // device registration. The access token must stay in storage until the
    // request is dispatched, so we clear it in `finally`.
    const { fcm_token } = getPushTokenFields();
    void logoutUserApi(fcm_token ? { fcm_token } : {})
      .catch(() => {
        // Ignore network/4xx errors: logout must always succeed locally.
      })
      .finally(() => {
        logout();
      });

    setUser(null);
    setTokenState(null);
    // user будет удалён из localStorage через useEffect

    // Диспатчим событие для очистки Google SDK
    window.dispatchEvent(new Event("auth:logout"));
  };

  // Refresh user data from API
  const refreshUser = async () => {
    if (!token) return;

    const userId = user?.id || user?.user?.id;
    if (!userId) return;

    try {
      const res = await api.get(`/users/${userId}/details`);
      setUser(res.data.data);
      localStorage.setItem("user", JSON.stringify(res.data.data));
    } catch (error) {
      console.error("Failed to refresh user data:", error);
      // Don't logout on refresh failure, just log the error
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        verifyEmail,
        googleAuth,
        appleAuth,
        logout: handleLogout,
        refreshUser,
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
