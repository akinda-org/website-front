import { useEffect, useRef, useCallback, useState } from "react";
import { App } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../api/auth/AuthProvider";
import { Paths } from "../router/paths";
import { APP_DEEP_LINK_SCHEME } from "../api/config";

interface GoogleCredentialResponse {
  credential?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (res: GoogleCredentialResponse) => void;
            use_fedcm_for_prompt?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: { theme: string; size: string; width: number }
          ) => void;
        };
      };
    };
    __FLUTTER_WEBVIEW__?: boolean;
    __openGoogleSignInInBrowser__?: (url: string) => void;
  }
}

const isWebView = (): boolean =>
  window.__FLUTTER_WEBVIEW__ === true ||
  typeof window.__openGoogleSignInInBrowser__ === "function";

/** Google OAuth web client ID. Set via `VITE_GOOGLE_CLIENT_ID` env var (see `.env.example`). */
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";



  

export const useGoogleAuthCustomButton = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { googleAuth } = useAuth();

  const webViewMode = isWebView();

  /** контейнер, в котором Google отрендерит кнопку */
  const googleContainerRef = useRef<HTMLDivElement | null>(null);

  const initializedRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);

  /* ============== callback ============== */

  const onGoogleSuccess = useCallback(
    async (res: GoogleCredentialResponse) => {
      if (!res?.credential || loading) return;

      try {
        setLoading(true);
        await googleAuth(res.credential);

        message.success("Signed in with Google");
        navigate(Paths.HOME);
      } catch (e) {
        console.error(e);
        message.error("Google sign-in failed");
      } finally {
        setLoading(false);
      }
    },
    [googleAuth, loading, message, navigate]
  );

  /* ============== init SDK ============== */

  useEffect(() => {
    if (webViewMode || !window.google || initializedRef.current) return;

    if (!GOOGLE_CLIENT_ID) {
      if (import.meta.env.DEV) {
        console.warn(
          "[Google Sign In] VITE_GOOGLE_CLIENT_ID is not set. Google sign-in is disabled (see .env.example).",
        );
      }
      return;
    }

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: onGoogleSuccess,
      use_fedcm_for_prompt: false,
    });

    initializedRef.current = true;
    setReady(true);
  }, [onGoogleSuccess, webViewMode]);

  /* ============== render hidden button ============== */

  useEffect(() => {
    if (
      webViewMode ||
      !ready ||
      !googleContainerRef.current ||
      !window.google
    )
      return;

    window.google.accounts.id.renderButton(googleContainerRef.current, {
      theme: "outline",
      size: "large",
      width: 300,
    });
  }, [ready, webViewMode]);

  /* ============== WebView: receive token from Flutter ============== */

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      const data = event.data;
      if (data?.type !== "GOOGLE_ID_TOKEN" || typeof data?.token !== "string")
        return;
      const token = data.token.trim();
      if (!token) return;

      try {
        setLoading(true);
        await googleAuth(token);
        message.success("Signed in with Google");
        navigate(Paths.HOME);
      } catch (e) {
        console.error(e);
        message.error("Google sign-in failed");
      } finally {
        setLoading(false);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [googleAuth, message, navigate]);

  /* ============== WebView: open system browser for Google sign-in ============== */

  const openGoogleSignInInBrowser = useCallback(() => {
    if (loading) return;
    const scheme = APP_DEEP_LINK_SCHEME || "akinda";
    const url = `${window.location.origin}${Paths.GOOGLE_EXTERNAL_AUTH}?scheme=${encodeURIComponent(scheme)}`;
    if (typeof window.__openGoogleSignInInBrowser__ === "function") {
      window.__openGoogleSignInInBrowser__(url);
    } else {
      message.error("Opening browser is not supported");
    }
  }, [loading, message]);

  /* ============== public API ============== */

  const triggerGoogleLogin = useCallback(() => {
    if (!googleContainerRef.current || loading) return;

    const googleBtn = googleContainerRef.current.querySelector(
      "div[role=button]"
    ) as HTMLElement | null;

    googleBtn?.click(); // 👈 официальный клик
  }, [loading]);

  return {
    googleContainerRef,
    triggerGoogleLogin,
    isGoogleReady: ready,
    isGoogleLoading: loading,
    isWebView: webViewMode,
    openGoogleSignInInBrowser,
  };
};
