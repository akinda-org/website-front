import { useCallback, useEffect, useRef, useState } from "react";

/** Apple Sign in config. Override via VITE_APPLE_* env vars. */
export const APPLE_CLIENT_ID =
  import.meta.env.VITE_APPLE_CLIENT_ID || "io.investSignin.akindaInvestMobile";
export const APPLE_REDIRECT_URI =
  import.meta.env.VITE_APPLE_REDIRECT_URI ||
  (typeof window !== "undefined"
    ? /localhost|127\.0\.0\.1/.test(window.location.hostname)
      ? "https://test.akinda.io/auth/apple/callback"
      : `${window.location.origin}/auth/apple/callback`
    : "");

declare global {
  interface Window {
    AppleID?: { auth: AppleIDAuth };
  }
}

interface AppleIDAuth {
  init: (config: {
    clientId: string;
    scope?: string;
    redirectURI: string;
    usePopup?: boolean;
  }) => void;
  signIn: () => Promise<{
    authorization: { code: string; id_token: string; state: string };
    user?: { email?: string; name?: { firstName?: string; lastName?: string } };
  }>;
}

export interface UseAppleSignInConfig {
  clientId: string;
  redirectURI: string;
  scope?: string[];
  usePopup?: boolean;
}

const APPLE_SDK_URL =
  "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";

let scriptLoadPromise: Promise<void> | null = null;

const DEBUG = import.meta.env.DEV;
const log = (...args: unknown[]) => DEBUG && console.log("[Apple Sign In]", ...args);

function loadAppleSDK(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Window is not defined"));
  if (window.AppleID?.auth) {
    log("SDK already loaded");
    return Promise.resolve();
  }
  if (scriptLoadPromise) {
    log("SDK load in progress, waiting...");
    return scriptLoadPromise;
  }

  const existing = document.querySelector(`script[src="${APPLE_SDK_URL}"]`);
  if (existing) {
    log("SDK script tag exists, waiting for load");
    scriptLoadPromise = new Promise((resolve) => {
      window.AppleID?.auth ? resolve() : existing.addEventListener("load", () => resolve());
    });
    return scriptLoadPromise;
  }

  log("Loading SDK from", APPLE_SDK_URL);
  scriptLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = APPLE_SDK_URL;
    script.async = true;
    script.onload = () => {
      log("SDK loaded successfully");
      resolve();
    };
    script.onerror = () => {
      scriptLoadPromise = null;
      log("SDK load failed");
      reject(new Error("Failed to load Apple Sign in SDK"));
    };
    document.head.appendChild(script);
  });
  return scriptLoadPromise;
}

export function useAppleSignIn(config: UseAppleSignInConfig) {
  const { clientId, redirectURI, scope = ["name", "email"], usePopup = true } = config;
  const [loading, setLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const initializedRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadAppleSDK()
      .then(() => {
        if (cancelled || !isMountedRef.current) return;
        const AppleID = window.AppleID;
        if (!AppleID?.auth) throw new Error("Apple Sign in SDK not available");
        if (!initializedRef.current) {
          const initConfig = {
            clientId,
            redirectURI,
            scope: Array.isArray(scope) ? scope.join(" ") : scope,
            usePopup,
          };
          log("Initializing with config:", initConfig);
          AppleID.auth.init(initConfig);
          initializedRef.current = true;
        }
        if (isMountedRef.current) {
          log("SDK ready, isReady=true");
          setIsReady(true);
        }
      })
      .catch((err) => {
        if (!cancelled && isMountedRef.current) {
          log("SDK init failed:", err);
          setIsReady(false);
        }
      })
      .finally(() => {
        if (!cancelled && isMountedRef.current) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [clientId, redirectURI, scope, usePopup]);

  const signIn = useCallback(async (): Promise<{ idToken: string; code: string } | null> => {
    const AppleID = window.AppleID;
    if (!AppleID?.auth) {
      log("signIn aborted: SDK not loaded");
      console.error("[Apple Sign In] SDK not loaded. Check redirect URI (must be HTTPS domain, not localhost).");
      return null;
    }
    log("signIn called, opening popup...");
    setLoading(true);
    try {
      const data = await AppleID.auth.signIn();
      if (!isMountedRef.current) return null;
      const auth = data?.authorization;
      if (!auth?.id_token || !auth?.code) {
        log("Invalid response:", data);
        return null;
      }
      log("signIn success, got id_token and code");
      return { idToken: auth.id_token, code: auth.code };
    } catch (err) {
      if (!isMountedRef.current) return null;
      const e = err as { error?: string };
      if (e?.error === "user_cancelled_authorize" || e?.error === "popup_closed_by_user") {
        log("User cancelled");
        return null;
      }
      log("signIn error:", err);
      throw err;
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  }, []);

  return { signIn, loading, isReady };
}
