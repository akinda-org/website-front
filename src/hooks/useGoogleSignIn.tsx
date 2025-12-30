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
    const googleButton = googleButtonRef.current.querySelector<HTMLElement>(
      'div[role="button"], iframe'
    );

    if (googleButton) {
      // Try to click the button directly
      if (googleButton.tagName === "DIV") {
        googleButton.click();
      } else if (googleButton.tagName === "IFRAME") {
        // For iframe, try to trigger click via postMessage or find the button inside
        try {
          const iframe = googleButton as HTMLIFrameElement;
          // Try to access iframe content (might fail due to CORS)
          iframe.contentWindow?.postMessage({ type: "click" }, "*");
        } catch (e) {
          // If postMessage fails, try to find and click the button element
          const buttonElement =
            googleButtonRef.current.querySelector<HTMLElement>(
              'div[role="button"]'
            );
          if (buttonElement) {
            buttonElement.click();
          }
        }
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
      });

      googleButtonRef.current.innerHTML = ""; // важно!
      // Hide the Google button - we'll use custom button instead
      if (googleButtonRef.current) {
        googleButtonRef.current.style.display = "none";
      }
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
