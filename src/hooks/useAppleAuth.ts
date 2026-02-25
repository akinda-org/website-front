import { useCallback } from "react";
import { App } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../api/auth/AuthProvider";
import { Paths } from "../router/paths";
import {
  APPLE_CLIENT_ID,
  APPLE_REDIRECT_URI,
  useAppleSignIn,
} from "./useAppleSignIn";

const DEBUG = import.meta.env.DEV;
const log = (...args: unknown[]) => DEBUG && console.log("[Apple Auth]", ...args);

type AppleAuthMode = "signIn" | "signUp";

interface UseAppleAuthOptions {
  mode?: AppleAuthMode;
}

export function useAppleAuth(options: UseAppleAuthOptions = {}) {
  const { mode = "signIn" } = options;
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { appleAuth } = useAuth();

  log("useAppleAuth init, mode:", mode, "clientId:", APPLE_CLIENT_ID, "redirectURI:", APPLE_REDIRECT_URI);

  const {
    signIn: signInWithApple,
    loading: isAppleLoading,
    isReady: isAppleReady,
  } = useAppleSignIn({
    clientId: APPLE_CLIENT_ID,
    redirectURI: APPLE_REDIRECT_URI,
    scope: ["name", "email"],
    usePopup: true,
  });

  const handleAppleAuth = useCallback(async () => {
    log("handleAppleAuth called, mode:", mode);

    if (!isAppleReady) {
      log("SDK not ready, skipping");
      message.warning("Apple Sign In is loading...");
      return;
    }

    try {
      log("Calling signInWithApple...");
      const result = await signInWithApple();

      if (result) {
        log("Got credentials, calling appleAuth API...");
        await appleAuth(result.idToken, result.code);
        log("Success, navigating to", Paths.HOME);
        message.success(
          mode === "signIn" ? "Signed in with Apple" : "Signed up with Apple"
        );
        navigate(Paths.HOME);
      } else if (!isAppleLoading) {
        log("No result (user cancelled)");
        message.info(
          mode === "signIn"
            ? "Sign in with Apple was cancelled"
            : "Sign up with Apple was cancelled"
        );
      }
    } catch (error: unknown) {
      log("Error:", error);
      const msg =
        error instanceof Error
          ? error.message
          : mode === "signIn"
            ? "Apple sign-in failed"
            : "Apple sign-up failed";
      message.error(msg);
      console.error("[Apple Auth]", error);
    }
  }, [
    isAppleReady,
    isAppleLoading,
    signInWithApple,
    appleAuth,
    message,
    navigate,
    mode,
  ]);

  return {
    handleAppleAuth,
    isAppleLoading,
    isAppleReady,
  };
}
