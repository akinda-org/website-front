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
          prompt: (momentNotification?: (notification: any) => void) => void;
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
    if (isLoading) return;

    if (!googleButtonRef.current) {
      message.error("Google Sign-In button is not ready. Please try again.");
      return;
    }

    // Find the Google button inside the ref and click it
    // Try multiple selectors for better compatibility
    const googleButton =
      googleButtonRef.current.querySelector<HTMLElement>(
        'div[role="button"]'
      ) ||
      googleButtonRef.current.querySelector<HTMLElement>("iframe") ||
      googleButtonRef.current.querySelector<HTMLElement>("div");

    if (!googleButton) {
      message.error(
        "Google Sign-In button is not available. Please refresh the page."
      );
      return;
    }

    // Use native click() method which works better on mobile devices
    // This triggers the actual Google Sign-In flow without using prompt()
    try {
      googleButton.click();
    } catch (error) {
      console.error("Google button click error:", error);
      // Fallback: try dispatchEvent for better compatibility
      try {
        const clickEvent = new MouseEvent("click", {
          view: window,
          bubbles: true,
          cancelable: true,
        });
        googleButton.dispatchEvent(clickEvent);
      } catch (fallbackError) {
        console.error("Google button fallback error:", fallbackError);
        message.error("Failed to initiate Google Sign-In. Please try again.");
      }
    }
  }, [isLoading, message]);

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
        ux_mode: "popup", // Use popup mode for all devices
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
