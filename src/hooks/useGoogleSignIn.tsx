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
const GOOGLE_REDIRECT_URI = "https://api.akinda.io/api/v1/auth/google/callback";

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

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    setIsReady(true);
  }, [handleGoogleResponse]);

  /* ================= public API ================= */

  const signInWithGoogle = useCallback(() => {
    if (isLoading) return;

    // 🚨 In-app browsers → сразу redirect
    if (isInAppBrowser()) {
      redirectToGoogleOAuth();
      return;
    }

    // 🚨 SDK не готов → redirect
    if (!window.google || !isReady) {
      redirectToGoogleOAuth();
      return;
    }

    try {
      window.google.accounts.id.prompt((notification: any) => {
        // ❌ FedCM blocked / user denied
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          console.warn(
            "FedCM blocked:",
            notification.getNotDisplayedReason?.()
          );
          redirectToGoogleOAuth();
        }
      });
    } catch (e) {
      console.error("FedCM error:", e);
      redirectToGoogleOAuth();
    }
  }, [isReady, isLoading, redirectToGoogleOAuth]);

  return {
    signInWithGoogle,
    isGoogleLoading: isLoading,
    isGoogleReady: isReady,
  };
};
