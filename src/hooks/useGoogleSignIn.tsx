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
          disableAutoSelect: () => void;
          cancel: () => void;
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

// Helper function to detect Android device
const isAndroid = (): boolean => {
  if (typeof window === "undefined") return false;
  const userAgent =
    navigator.userAgent || navigator.vendor || (window as any).opera;
  return /android/i.test(userAgent);
};

export const useGoogleSignIn = (options: UseGoogleSignInOptions = {}) => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { googleAuth, token } = useAuth();

  const googleButtonRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const isAndroidDevice = useMemo(() => isAndroid(), []);
  const [initKey, setInitKey] = useState(0); // Key to force re-initialization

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

    // Special handling for Android devices
    if (isAndroidDevice) {
      // For Android, use a more reliable approach with multiple event types
      try {
        // Method 1: Try pointer events (works well on Android Chrome)
        const pointerDown = new PointerEvent("pointerdown", {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          pointerType: "touch",
          isPrimary: true,
        });
        const pointerUp = new PointerEvent("pointerup", {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          pointerType: "touch",
          isPrimary: true,
        });

        googleButton.dispatchEvent(pointerDown);
        setTimeout(() => {
          googleButton.dispatchEvent(pointerUp);
          // Trigger click after pointer events
          setTimeout(() => {
            googleButton.click();
          }, 50);
        }, 50);
      } catch (pointerError) {
        console.log("Pointer event failed, trying mouse events:", pointerError);
        // Method 2: Try mouse events (fallback)
        try {
          const mouseDown = new MouseEvent("mousedown", {
            bubbles: true,
            cancelable: true,
            view: window,
            buttons: 1,
          });
          const mouseUp = new MouseEvent("mouseup", {
            bubbles: true,
            cancelable: true,
            view: window,
            buttons: 1,
          });
          const clickEvent = new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
            view: window,
          });

          googleButton.dispatchEvent(mouseDown);
          setTimeout(() => {
            googleButton.dispatchEvent(mouseUp);
            setTimeout(() => {
              googleButton.dispatchEvent(clickEvent);
            }, 10);
          }, 10);
        } catch (mouseError) {
          console.log("Mouse event failed, trying direct click:", mouseError);
          // Method 3: Direct click (final fallback)
          googleButton.click();
        }
      }
      return;
    }

    // For non-Android devices (PC, iPhone), use standard click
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
  }, [isLoading, message, isAndroidDevice]);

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

  // Re-initialize Google Sign-In when token changes (especially after logout)
  useEffect(() => {
    if (!token && window.google) {
      // User logged out - reset Google Sign-In state
      try {
        window.google.accounts.id.disableAutoSelect();
        window.google.accounts.id.cancel();
      } catch (error) {
        console.log("Error resetting Google Sign-In:", error);
      }
      // Force re-initialization by incrementing the key
      setInitKey((prev) => prev + 1);
    }
  }, [token]);

  useEffect(() => {
    let intervalId: number | null = null;

    const initGoogle = () => {
      if (!window.google || !googleButtonRef.current) return;

      // Reset Google Sign-In state before re-initializing
      try {
        window.google.accounts.id.disableAutoSelect();
        window.google.accounts.id.cancel();
      } catch (error) {
        // Ignore errors if methods don't exist
        console.log("Error resetting Google Sign-In state:", error);
      }

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleSignIn,
        ux_mode: "popup", // Keep popup for all devices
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
  }, [handleGoogleSignIn, buttonConfig, initKey]);

  return {
    googleButtonRef,
    handleGoogleClick,
    isGoogleLoading: isLoading,
  };
};
