import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { App } from "antd";
import { useAuth } from "../api/auth/AuthProvider";
import { Paths } from "../router/paths";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: CredentialResponse) => void;
            ux_mode?: string;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            element: HTMLElement,
            config: {
              theme?: string;
              size?: string;
              text?: string;
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

interface CredentialResponse {
  credential: string;
}

const GOOGLE_CLIENT_ID =
  "505669149554-oals51cp64aq1bcplg8rkmr1hlfn1fne.apps.googleusercontent.com";

interface UseGoogleSignInOptions {
  buttonConfig?: {
    theme?: string;
    size?: string;
    text?: string;
    width?: number;
  };
}

export const useGoogleSignIn = (options: UseGoogleSignInOptions = {}) => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { googleAuth } = useAuth();

  const googleButtonRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const buttonConfig = useMemo(
    () => ({
      theme: "outline",
      size: "large",
      text: "signup_with",
      ...options.buttonConfig,
    }),
    [options.buttonConfig]
  );

  // Handle custom button click - programmatically click the hidden Google button
  const handleGoogleClick = useCallback(() => {
    if (isLoading || !googleButtonRef.current) return;

    // Find the Google button inside the ref and click it
    // Try multiple selectors for better compatibility
    const googleButton =
      googleButtonRef.current.querySelector<HTMLElement>(
        'div[role="button"]'
      ) ||
      googleButtonRef.current.querySelector<HTMLElement>("iframe") ||
      googleButtonRef.current.querySelector<HTMLElement>("div");

    if (googleButton) {
      // Try multiple click methods for mobile compatibility
      try {
        // Method 1: dispatchEvent with MouseEvent (best for mobile)
        const clickEvent = new MouseEvent("click", {
          view: window,
          bubbles: true,
          cancelable: true,
        });
        googleButton.dispatchEvent(clickEvent);

        // Method 2: Also try touchstart for mobile
        const touchEvent = new TouchEvent("touchstart", {
          view: window,
          bubbles: true,
          cancelable: true,
        });
        googleButton.dispatchEvent(touchEvent);
      } catch (e) {
        // Fallback: use simple click
        googleButton.click();
      }
    }
  }, [isLoading]);

  const handleGoogleSignIn = useCallback(
    async (response: CredentialResponse) => {
      if (isLoading) return; // защита от двойного клика

      try {
        setIsLoading(true);

        if (!response?.credential) {
          throw new Error("Empty Google credential");
        }

        await googleAuth(response.credential);

        message.success("Successfully signed in with Google!");
        navigate(Paths.HOME);
      } catch (error: any) {
        console.error("Google sign-in error:", error);

        const errorMessage =
          error?.response?.data?.error || error?.message || "";

        if (
          errorMessage.includes("origin_mismatch") ||
          error?.response?.status === 400
        ) {
          message.error({
            content: (
              <div>
                <div style={{ marginBottom: 8 }}>
                  Ошибка настройки OAuth: origin не зарегистрирован в Google
                  Cloud Console
                </div>
                <div style={{ fontSize: 12, color: "#717680" }}>
                  См. инструкции в файле GOOGLE_OAUTH_SETUP.md
                </div>
              </div>
            ),
            duration: 8,
          });
        } else {
          message.error(
            errorMessage || "Failed to sign in with Google. Please try again."
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [googleAuth, message, navigate, isLoading]
  );

  useEffect(() => {
    let intervalId: number | null = null;

    const initGoogle = () => {
      if (!window.google || !googleButtonRef.current) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleSignIn,
        ux_mode: "popup", // Better for mobile
        auto_select: false,
      });

      googleButtonRef.current.innerHTML = ""; // важно!
      window.google.accounts.id.renderButton(
        googleButtonRef.current,
        buttonConfig
      );
    };

    if (window.google) {
      initGoogle();
    } else {
      intervalId = window.setInterval(() => {
        if (window.google) {
          initGoogle();
          if (intervalId) clearInterval(intervalId);
        }
      }, 100);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [handleGoogleSignIn, buttonConfig]);

  return {
    googleButtonRef,
    handleGoogleClick,
    isGoogleLoading: isLoading,
  };
};
