import { useEffect, useState } from "react";
import { getCachedPushToken } from "../api/auth/pushToken";

interface LogEntry {
  ts: number;
  type: "event" | "cache" | "api";
  message: string;
}

const NATIVE_EVENT = "nativePushToken";

/**
 * Dev-only overlay to debug the push-token flow inside a TestFlight WebView.
 * Renders only when `?debug=1` is present in the URL.
 *
 * Shows:
 * - WebView detection flags
 * - Live stream of nativePushToken events
 * - Current cached token value
 * - API call results (device-token, logout)
 */
export const PushTokenDebugOverlay = () => {
  const [visible, setVisible] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [cachedToken, setCachedToken] = useState<ReturnType<typeof getCachedPushToken>>(null);
  const [minimized, setMinimized] = useState(false);

  const addLog = (type: LogEntry["type"], message: string) => {
    setLogs((prev) => [...prev.slice(-49), { ts: Date.now(), type, message }]);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("debug") !== "1") return;
    setVisible(true);

    // Initial cache read
    setCachedToken(getCachedPushToken());
    addLog("cache", `Initial: ${JSON.stringify(getCachedPushToken())}`);

    // Listen for native push token events
    const handleEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      addLog("event", `Received: ${JSON.stringify(detail)}`);
      // Re-read cache after the main handler processes it
      setTimeout(() => setCachedToken(getCachedPushToken()), 50);
    };
    window.addEventListener(NATIVE_EVENT, handleEvent);

    // Intercept fetch/XHR to log device-token and logout calls
    const origFetch = window.fetch;
    window.fetch = async (...args) => {
      const url = typeof args[0] === "string" ? args[0] : (args[0] as Request).url;
      const isRelevant = /device-token|logout/.test(url);
      if (isRelevant) {
        addLog("api", `→ ${url}`);
      }
      try {
        const res = await origFetch(...args);
        if (isRelevant) {
          const clone = res.clone();
          clone.text().then((body) => {
            addLog("api", `← ${res.status} ${body.slice(0, 200)}`);
          });
        }
        return res;
      } catch (err) {
        if (isRelevant) addLog("api", `← ERROR ${String(err)}`);
        throw err;
      }
    };

    return () => {
      window.removeEventListener(NATIVE_EVENT, handleEvent);
      window.fetch = origFetch;
    };
  }, []);

  if (!visible) return null;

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
      {!minimized && (
        <>
          <div style={{ marginBottom: 4 }}>
            <b>WebView:</b> {isFlutterWebView ? "✅ YES" : "❌ NO"}
          </div>
          <div style={{ marginBottom: 4, wordBreak: "break-all" }}>
            <b>Cached:</b> {cachedToken ? JSON.stringify(cachedToken) : "(none)"}
          </div>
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
