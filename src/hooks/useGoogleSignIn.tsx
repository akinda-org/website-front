import { useEffect, useCallback, useState, useRef } from "react";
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

export const useGoogleSignIn = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { googleAuth } = useAuth();

  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleGoogleResponse = useCallback(
    async (response: CredentialResponse) => {
      // Clear any pending timeout
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!response?.credential) {
        setIsLoading(false);
        message.error("Google authentication failed");
        return;
      }

      try {
        setIsLoading(true);

        await googleAuth(response.credential);

        message.success("Successfully signed in with Google");
        navigate(Paths.HOME);
      } catch (error: any) {
        console.error("Google auth error:", error);

        const errorMessage = error?.response?.data?.error || error?.message;

        message.error(errorMessage || "Failed to sign in with Google");
      } finally {
        setIsLoading(false);
      }
    },
    [googleAuth, message, navigate]
  );

  useEffect(() => {
    // Suppress FedCM errors in console - they are expected when FedCM is disabled
    const errorListener = (event: ErrorEvent) => {
      const errorMessage = event.message || "";
      if (
        errorMessage.includes("FedCM") ||
        errorMessage.includes("AbortError") ||
        errorMessage.includes("GSI_LOGGER") ||
        errorMessage.includes("signal is aborted")
      ) {
        // Suppress FedCM-related errors - they are expected when FedCM is disabled
        event.preventDefault();
        return false;
      }
    };

    // Suppress unhandled promise rejections from FedCM
    const rejectionListener = (event: PromiseRejectionEvent) => {
      const errorMessage =
        event.reason?.message || event.reason?.toString() || "";
      if (
        errorMessage.includes("FedCM") ||
        errorMessage.includes("AbortError") ||
        errorMessage.includes("GSI_LOGGER")
      ) {
        // Suppress FedCM-related promise rejections
        event.preventDefault();
      }
    };

    window.addEventListener("error", errorListener);
    window.addEventListener("unhandledrejection", rejectionListener);

    // Wait for Google script to load
    const checkGoogle = () => {
      if (window.google?.accounts?.id) {
        try {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleGoogleResponse,
            auto_select: false,
            cancel_on_tap_outside: true,
            ux_mode: "popup", // Use popup as fallback when FedCM is disabled
          });

          setIsReady(true);
        } catch (error) {
          console.error(
            "Failed to initialize Google Identity Services:",
            error
          );
        }
      } else {
        // Retry after a short delay
        setTimeout(checkGoogle, 100);
      }
    };

    checkGoogle();

    // Timeout after 10 seconds
    const timeout = setTimeout(() => {
      if (!isReady) {
        console.warn("Google Identity Services failed to load");
      }
    }, 10000);

    return () => {
      window.removeEventListener("error", errorListener);
      window.removeEventListener("unhandledrejection", rejectionListener);
      clearTimeout(timeout);
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, [handleGoogleResponse, isReady]);

  const signInWithGoogle = useCallback(() => {
    if (!window.google || !isReady || isLoading) return;

    // Set loading state immediately
    setIsLoading(true);

    // Set timeout to reset loading if prompt doesn't respond
    loadingTimeoutRef.current = setTimeout(() => {
      setIsLoading(false);
      console.warn("Google prompt timeout - resetting loading state");
    }, 30000); // 30 seconds timeout

    try {
      window.google.accounts.id.prompt((notification: any) => {
        // Clear timeout when notification is received
        if (loadingTimeoutRef.current) {
          clearTimeout(loadingTimeoutRef.current);
          loadingTimeoutRef.current = null;
        }

        if (notification.isNotDisplayed()) {
          const reasons = notification.getNotDisplayedReason();
          setIsLoading(false);

          // Log reasons for debugging, but don't show error to user
          // FedCM errors are expected when disabled
          if (
            !reasons?.includes("browser_not_supported") &&
            !reasons?.includes("invalid_client") &&
            !reasons?.includes("suppressed_by_user")
          ) {
            console.log("Google prompt not displayed:", reasons);
          }
        } else if (notification.isSkippedMoment()) {
          setIsLoading(false);
          console.log("Google prompt skipped");
        } else if (notification.isDismissedMoment()) {
          setIsLoading(false);
          console.log("Google prompt dismissed");
        } else if (notification.isDisplayMoment()) {
          // Prompt is being displayed - keep loading state
          console.log("Google prompt is being displayed");
        }
      });
    } catch (error: any) {
      // Clear timeout on error
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      setIsLoading(false);

      // Suppress FedCM-related errors
      const errorMessage = error?.message || error?.toString() || "";
      if (
        errorMessage.includes("FedCM") ||
        errorMessage.includes("AbortError") ||
        errorMessage.includes("NetworkError")
      ) {
        // FedCM errors are expected when disabled - don't show error to user
        // The pending requests to .well-known/web-identity and /gsi/fedcm.json
        // are normal when FedCM is disabled - they will eventually timeout
        return;
      }

      console.error("Error triggering Google prompt:", error);
      message.error("Failed to initiate Google Sign-In. Please try again.");
    }
  }, [isReady, isLoading, message]);

  return {
    signInWithGoogle,
    isGoogleReady: isReady,
    isGoogleLoading: isLoading,
  };
};
