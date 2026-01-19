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
  "505669149554-qfsg70vep8gikbd8c7n3a10bg80njri3.apps.googleusercontent.com";



  

export const useGoogleAuthCustomButton = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { googleAuth } = useAuth();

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
    if (!window.google || initializedRef.current) return;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: onGoogleSuccess,
      use_fedcm_for_prompt: false,
    });

    initializedRef.current = true;
    setReady(true);
  }, [onGoogleSuccess]);

  /* ============== render hidden button ============== */

  useEffect(() => {
    if (!ready || !googleContainerRef.current || !window.google) return;

    window.google.accounts.id.renderButton(googleContainerRef.current, {
      theme: "outline",
      size: "large",
      width: 300,
    });
  }, [ready]);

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
  };
};
