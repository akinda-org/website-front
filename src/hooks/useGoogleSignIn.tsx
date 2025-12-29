import { useEffect, useCallback } from "react";
import { App } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../api/auth/AuthProvider";
import { Paths } from "../router/paths";

declare global {
  interface Window {
    google?: any;
  }
}

const GOOGLE_CLIENT_ID =
  "505669149554-oals51cp64aq1bcplg8rkmr1hlfn1fne.apps.googleusercontent.com";

interface CredentialResponse {
  credential: string;
}

export const useGoogleSignIn = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { googleAuth } = useAuth();

  const handleGoogleSignIn = useCallback(
    async (response: CredentialResponse) => {
      try {
        if (!response?.credential) {
          throw new Error("Empty Google credential");
        }

        await googleAuth(response.credential);
        message.success("Successfully signed in with Google!");
        navigate(Paths.HOME);
      } catch (error: any) {
        console.error("Google sign-in error:", error);
        message.error(
          error?.response?.data?.message ||
            error?.message ||
            "Google sign-in failed"
        );
      }
    },
    [googleAuth, message, navigate]
  );

  useEffect(() => {
    const initGoogle = () => {
      if (!window.google) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleSignIn,
      });
    };

    if (window.google) {
      initGoogle();
    } else {
      const interval = setInterval(() => {
        if (window.google) {
          initGoogle();
          clearInterval(interval);
        }
      }, 100);

      return () => clearInterval(interval);
    }
  }, [handleGoogleSignIn]);

  const signInWithGoogle = () => {
    if (!window.google) {
      message.error("Google SDK not loaded");
      return;
    }

    window.google.accounts.id.prompt();
  };

  return {
    signInWithGoogle,
  };
};
