import { useEffect, useState } from "react";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import api from "../api/auth/api";
import { getCachedPushToken, getPushTokenFields } from "../api/auth/pushToken";

interface LogEntry {
  ts: number;
  type: "event" | "cache" | "api";
  message: string;
}

const NATIVE_EVENT = "nativePushToken";
const RELEVANT_API = /device-token|\/auth\/logout|\/auth\/login|\/auth\/register/;

const isRelevantUrl = (url?: string): boolean =>
  typeof url === "string" && RELEVANT_API.test(url);

/**
 * On-screen overlay to debug the push-token flow inside a TestFlight WebView.
 *
 * Shows:
 * - WebView detection flags
 * - Live stream of nativePushToken events
 * - Current cached token value
 * - Auth API call results (login, register, device-token, logout)
 */
export const PushTokenDebugOverlay = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [cachedToken, setCachedToken] = useState<ReturnType<typeof getCachedPushToken>>(null);
  const [minimized, setMinimized] = useState(false);

  const addLog = (type: LogEntry["type"], message: string) => {
    setLogs((prev) => [...prev.slice(-49), { ts: Date.now(), type, message }]);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const refreshCached = () => setCachedToken(getCachedPushToken());

    refreshCached();
    const fields = getPushTokenFields();
    addLog(
      "cache",
      `Initial fcm_token=${fields.fcm_token ?? "(none)"} platform=${fields.platform ?? "(none)"}`,
    );

    const handleEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const eventToken =
        typeof detail?.token === "string" ? detail.token : "(invalid)";
      const eventPlatform =
        detail?.platform === "ios" || detail?.platform === "android"
          ? detail.platform
          : "(invalid)";
      addLog(
        "event",
        `Received fcm_token=${eventToken} platform=${eventPlatform}`,
      );
      setTimeout(refreshCached, 50);
    };
    window.addEventListener(NATIVE_EVENT, handleEvent);

    const requestInterceptor = api.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const url = config.url ?? "";
        if (isRelevantUrl(url)) {
          addLog("api", `→ ${config.method?.toUpperCase() ?? "POST"} ${url} ${JSON.stringify(config.data ?? {})}`);
        }
        return config;
      },
    );

    const responseInterceptor = api.interceptors.response.use(
      (response: AxiosResponse) => {
        const url = response.config.url ?? "";
        if (isRelevantUrl(url)) {
          addLog(
            "api",
            `← ${response.status} ${JSON.stringify(response.data).slice(0, 200)}`,
          );
        }
        return response;
      },
      (error) => {
        const url = error.config?.url ?? "";
        if (isRelevantUrl(url)) {
          const status = error.response?.status ?? "ERR";
          const body = JSON.stringify(error.response?.data ?? error.message).slice(0, 200);
          addLog("api", `← ${status} ${body}`);
        }
        return Promise.reject(error);
      },
    );

    return () => {
      window.removeEventListener(NATIVE_EVENT, handleEvent);
      api.interceptors.request.eject(requestInterceptor);
      api.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  const isFlutterWebView =
    typeof window !== "undefined" &&
    (window.__FLUTTER_WEBVIEW__ === true ||
      typeof window.__openGoogleSignInInBrowser__ === "function");

  const overlayStyle: React.CSSProperties = {
    position: "fixed",
    bottom: 10,
    left: 10,
    right: 10,
    maxHeight: minimized ? 36 : "40vh",
    background: "rgba(0,0,0,0.85)",
    color: "#0f0",
    fontFamily: "monospace",
    fontSize: 11,
    padding: 8,
    borderRadius: 8,
    zIndex: 99999,
    overflow: "auto",
    pointerEvents: "auto",
  };

  const pushFields = getPushTokenFields();
  const fcmToken = pushFields.fcm_token ?? cachedToken?.token ?? null;
  const platform = pushFields.platform ?? cachedToken?.platform ?? null;

  const rowStyle: React.CSSProperties = {
    marginBottom: 4,
    wordBreak: "break-all",
  };

  const labelStyle: React.CSSProperties = {
    color: "#8f8",
    display: "inline-block",
    minWidth: 72,
  };

  const valueStyle = (present: boolean): React.CSSProperties => ({
    color: present ? "#0f0" : "#f66",
  });

  return (
    <div style={overlayStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <strong>Push Token Debug</strong>
        <button
          onClick={() => setMinimized((m) => !m)}
          style={{ background: "transparent", color: "#0f0", border: "1px solid #0f0", borderRadius: 4, cursor: "pointer" }}
        >
          {minimized ? "▲" : "▼"}
        </button>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>fcm_token:</span>
        <span style={valueStyle(Boolean(fcmToken))}>{fcmToken ?? "(none)"}</span>
      </div>
      <div style={{ ...rowStyle, marginBottom: minimized ? 0 : 8 }}>
        <span style={labelStyle}>platform:</span>
        <span style={valueStyle(Boolean(platform))}>{platform ?? "(none)"}</span>
      </div>
      {!minimized && (
        <>
          <div style={{ marginBottom: 4 }}>
            <b>WebView:</b> {isFlutterWebView ? "✅ YES" : "❌ NO"}
          </div>
          {cachedToken?.ts != null && (
            <div style={{ marginBottom: 4, color: "#8f8" }}>
              <b>cached_at:</b>{" "}
              {new Date(
                cachedToken.ts > 1e12 ? cachedToken.ts : cachedToken.ts * 1000,
              ).toLocaleString()}
            </div>
          )}
          <div>
            <b>Log:</b>
            {logs.length === 0 && <div style={{ color: "#888" }}>(waiting for events...)</div>}
            {logs.map((l, i) => (
              <div key={i} style={{ color: l.type === "event" ? "#ff0" : l.type === "api" ? "#0ff" : "#0f0" }}>
                [{new Date(l.ts).toLocaleTimeString()}] [{l.type}] {l.message}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
