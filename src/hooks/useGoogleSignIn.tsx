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
  credential?: string;
}

const GOOGLE_CLIENT_ID =
  "505669149554-qfsg70vep8gikbd8c7n3a10bg80njri3.apps.googleusercontent.com";

export const useGoogleSignIn = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { googleAuth } = useAuth();

  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  /* ================= GSI callback ================= */

  const handleGoogleResponse = useCallback(
    async (response: CredentialResponse) => {
      if (!response?.credential) {
        console.warn("Google One Tap: no credential");
        return;
      }

      try {
        setIsLoading(true);

        await googleAuth(response.credential);

        message.success("Signed in with Google");
        navigate(Paths.HOME);
      } catch (e) {
        console.error("Google JWT auth failed", e);
        message.error("Google sign-in failed");
      } finally {
        setIsLoading(false);
      }
    },
    [googleAuth, message, navigate]
  );

  /* ================= init ================= */

  useEffect(() => {
    if (!window.google) return;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleResponse,

      // UX
      auto_select: false,
      cancel_on_tap_outside: true,

      // FedCM (Chrome)
      use_fedcm_for_prompt: true,
    });

    setIsReady(true);
  }, [handleGoogleResponse]);

  /* ================= public API ================= */

  const signInWithGoogle = useCallback(() => {
    if (isLoading) return;
    if (!window.google || !isReady) return;

    try {
      window.google.accounts.id.cancel();

      window.google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed?.()) {
          console.warn(
            "Google One Tap not displayed:",
            notification.getNotDisplayedReason?.()
          );
        }

        if (notification.isSkippedMoment?.()) {
          console.warn("Google One Tap skipped");
        }
      });
    } catch (e) {
      console.error("Google One Tap error", e);
    }
  }, [isReady, isLoading]);

  return {
    signInWithGoogle,
    isGoogleLoading: isLoading,
    isGoogleReady: isReady,
  };
};
