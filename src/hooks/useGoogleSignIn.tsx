import { useEffect, useRef, useCallback, useState } from "react";
import { App } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../api/auth/AuthProvider";
import { Paths } from "../router/paths";

declare global {
  interface Window {
    google?: any;
  }
}

interface GoogleCredentialResponse {
  credential?: string;
}

const GOOGLE_CLIENT_ID =
  "505669149554-oals51cp64aq1bcplg8rkmr1hlfn1fne.apps.googleusercontent.com";

interface UseGoogleAuthOptions {
  /** включать ли One Tap */
  oneTap?: boolean;
}

export const useGoogleAuth = (
  options: UseGoogleAuthOptions = {}
) => {
  const { oneTap = true } = options;

  const { message } = App.useApp();
  const navigate = useNavigate();
  const { googleAuth } = useAuth();

  const buttonRef = useRef<HTMLDivElement | null>(null);
  const initializedRef = useRef(false);

  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  /* ================= common callback ================= */

  const onGoogleSuccess = useCallback(
    async (res: GoogleCredentialResponse) => {
      if (!res?.credential || loading) return;

      try {
        setLoading(true);
        await googleAuth(res.credential);

        message.success("Signed in with Google");
        navigate(Paths.HOME);
      } catch (e) {
        console.error("Google auth failed", e);
        message.error("Google sign-in failed");
      } finally {
        setLoading(false);
      }
    },
    [googleAuth, loading, message, navigate]
  );

  /* ================= init SDK ================= */

  useEffect(() => {
    if (!window.google || initializedRef.current) return;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: onGoogleSuccess,

      // UX
      auto_select: false,
      cancel_on_tap_outside: true,

      // ⚠️ One Tap стабильнее без FedCM
      use_fedcm_for_prompt: false,
    });

    initializedRef.current = true;
    setReady(true);
  }, [onGoogleSuccess]);

  /* ================= render Google Button ================= */

  useEffect(() => {
    if (!ready || !buttonRef.current || !window.google) return;

    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      width: 320,
    });
  }, [ready]);

  /* ================= One Tap (optional) ================= */

  useEffect(() => {
    if (!ready || !oneTap || !window.google) return;

    window.google.accounts.id.prompt((notification: any) => {
      if (notification.isNotDisplayed?.()) {
        console.warn(
          "One Tap not displayed:",
          notification.getNotDisplayedReason?.()
        );
      }

      if (notification.isSkippedMoment?.()) {
        console.warn("One Tap skipped");
      }
    });
  }, [ready, oneTap]);

  /* ================= public API ================= */

  return {
    googleButtonRef: buttonRef,
    isGoogleReady: ready,
    isGoogleLoading: loading,
  };
};
