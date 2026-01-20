import { useEffect, useCallback, useState } from "react";
import { App } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../api/auth/AuthProvider";
import { Paths } from "../router/paths";

declare global {
  interface Window {
    google?: any;
  }
}

interface CredentialResponse {
  credential: string;
}

const GOOGLE_CLIENT_ID =
  "505669149554-oals51cp64aq1bcplg8rkmr1hlfn1fne.apps.googleusercontent.com";

// ⚠️ backend callback (OAuth redirect)
// Используем правильный redirect_uri в зависимости от окружения
const getRedirectUri = () => {
  const currentHost = window.location.origin;
  
  // В продакшене используем production callback
  if (currentHost.includes('akinda.io')) {
    return "https://api.akinda.io/api/v1/auth/google/callback";
  }
  
  // Для локальной разработки используем localhost callback
  // Этот URL должен быть добавлен в Google Console
  return "http://localhost:5173/auth/google/callback";
};

const GOOGLE_REDIRECT_URI = getRedirectUri();

export const useGoogleSignIn = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { googleAuth } = useAuth();

  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  /* ================= utils ================= */

  const isInAppBrowser = () =>
    /Instagram|FBAN|FBAV|Telegram|Line|Twitter/i.test(navigator.userAgent);

  const redirectToGoogleOAuth = useCallback(() => {
    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: GOOGLE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      prompt: "select_account",
    });

    window.location.href =
      "https://accounts.google.com/o/oauth2/v2/auth?" + params.toString();
  }, []);

  /* ================= FedCM callback ================= */

  const handleGoogleResponse = useCallback(
    async (response: CredentialResponse) => {
      if (!response?.credential) {
        redirectToGoogleOAuth();
        return;
      }

      try {
        setIsLoading(true);
        await googleAuth(response.credential);

        message.success("Successfully signed in with Google");
        navigate(Paths.HOME);
      } catch (error: any) {
        console.error("Google auth error:", error);
        redirectToGoogleOAuth();
      } finally {
        setIsLoading(false);
      }
    },
    [googleAuth, message, navigate, redirectToGoogleOAuth]
  );

  /* ================= init ================= */

  useEffect(() => {
    if (!window.google) return;

    try {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
        // Отключаем автоматический One Tap после первого отказа
        use_fedcm_for_prompt: true,
      });

      setIsReady(true);
    } catch (error) {
      console.error("Failed to initialize Google SDK:", error);
    }
  }, [handleGoogleResponse]);

  /* ================= cleanup ================= */

  const cleanup = useCallback(() => {
    if (window.google?.accounts?.id) {
      try {
        // Отменяем активные промпты
        window.google.accounts.id.cancel();
        // Сбрасываем состояние One Tap
        window.google.accounts.id.disableAutoSelect();
      } catch (error) {
        console.error("Error cleaning up Google SDK:", error);
      }
    }
    setIsLoading(false);
  }, []);

  // Слушаем событие logout для очистки
  useEffect(() => {
    const handleLogout = () => {
      cleanup();
    };

    window.addEventListener("auth:logout", handleLogout);
    return () => window.removeEventListener("auth:logout", handleLogout);
  }, [cleanup]);

  /* ================= public API ================= */

  const signInWithGoogle = useCallback(() => {
    if (isLoading) return;

    console.log("Google Sign In initiated", {
      isInAppBrowser: isInAppBrowser(),
      isReady,
      hasGoogleSDK: !!window.google,
    });

    // 🚨 In-app browsers → сразу redirect
    if (isInAppBrowser()) {
      console.log("In-app browser detected, using redirect flow");
      redirectToGoogleOAuth();
      return;
    }

    // 🚨 SDK не готов → redirect
    if (!window.google || !isReady) {
      console.log("Google SDK not ready, using redirect flow");
      redirectToGoogleOAuth();
      return;
    }

    try {
      // Сбрасываем состояние перед новой попыткой
      window.google.accounts.id.cancel();
      
      // Пробуем показать One Tap
      window.google.accounts.id.prompt((notification: any) => {
        const isDisplayed = notification.isDisplayed?.();
        const isNotDisplayed = notification.isNotDisplayed?.();
        const isSkipped = notification.isSkippedMoment?.();
        const reason = notification.getNotDisplayedReason?.();

        console.log("One Tap notification:", {
          isDisplayed,
          isNotDisplayed,
          isSkipped,
          reason,
        });

        // ❌ FedCM blocked / user denied → используем redirect
        if (isNotDisplayed || isSkipped) {
          console.warn("One Tap not displayed, using redirect flow. Reason:", reason);
          redirectToGoogleOAuth();
        }
      });
    } catch (e) {
      console.error("FedCM error, falling back to redirect:", e);
      redirectToGoogleOAuth();
    }
  }, [isReady, isLoading, redirectToGoogleOAuth]);

  return {
    signInWithGoogle,
    isGoogleLoading: isLoading,
    isGoogleReady: isReady,
    cleanup,
  };
};
