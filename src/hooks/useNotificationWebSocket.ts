import { useEffect, useRef, useCallback } from "react";
import { getAccessToken } from "../api/auth/authService";
import { getWebSocketUrl } from "../api/config";
import type { Notification } from "../api/services/notification.type";

const DEBUG = import.meta.env.DEV;
/** Verbose connection-lifecycle logging, dev-only to avoid noisy/leaky production consoles. */
const log = (...args: unknown[]) => DEBUG && log(...args);

/** Server may send different formats - support common variants */
interface WebSocketMessage {
  type?: string;
  message_type?: string;
  event?: string;
  data?: Notification | { unread_count?: number; notification?: Notification };
  notification?: Notification;
  unread_count?: number;
}

interface UseNotificationWebSocketOptions {
  onNotification?: (notification: Notification) => void;
  onUnreadCountUpdate?: (count: number) => void;
  enabled?: boolean;
}

export const useNotificationWebSocket = ({
  onNotification,
  onUnreadCountUpdate,
  enabled = true,
}: UseNotificationWebSocketOptions = {}) => {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const isConnectingRef = useRef(false);
  const isMountedRef = useRef(true);
  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000; // 3 seconds

  // Store callbacks and enabled in refs to avoid reconnecting when they change
  const onNotificationRef = useRef(onNotification);
  const onUnreadCountUpdateRef = useRef(onUnreadCountUpdate);
  const enabledRef = useRef(enabled);

  // Update refs when values change (without triggering reconnection)
  useEffect(() => {
    onNotificationRef.current = onNotification;
  }, [onNotification]);

  useEffect(() => {
    onUnreadCountUpdateRef.current = onUnreadCountUpdate;
  }, [onUnreadCountUpdate]);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const connect = useCallback(() => {
    log("[WebSocket] connect() called", {
      enabled: enabledRef.current,
      isConnecting: isConnectingRef.current,
      readyState: wsRef.current?.readyState,
      reconnectAttempts: reconnectAttemptsRef.current,
    });

    if (!enabledRef.current) {
      log("[WebSocket] ⏭️ Skipped: disabled (enabled=false)");
      return;
    }

    const token = getAccessToken();
    if (!token) {
      console.warn("[WebSocket] ⏭️ Skipped: no access token");
      return;
    }

    if (isConnectingRef.current) {
      log("[WebSocket] ⏭️ Skipped: already connecting");
      return;
    }

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      log("[WebSocket] ⏭️ Skipped: connection already open");
      return;
    }

    isConnectingRef.current = true;

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
      log("[WebSocket] Cleared pending reconnect timeout");
    }

    if (wsRef.current) {
      const prevState = wsRef.current.readyState;
      log("[WebSocket] Closing existing connection", { readyState: prevState });
      wsRef.current.close();
      wsRef.current = null;
    }

    try {
      const wsUrl = getWebSocketUrl("/notifications/ws", token);
      log("[WebSocket] 🔌 Creating connection", {
        url: wsUrl.replace(/token=[^&]+/, "token=***"),
      });
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        isConnectingRef.current = false;
        reconnectAttemptsRef.current = 0;
        log("[WebSocket] ✅ Connected", {
          readyState: ws.readyState,
          url: ws.url?.replace(/token=[^&]+/, "token=***"),
        });
      };

      ws.onmessage = (event) => {
        try {
          const raw = JSON.parse(event.data) as Record<string, unknown>;
          const message = raw as WebSocketMessage;

          const msgType =
            message.type ?? message.message_type ?? message.event ?? "";
          const dataObj = message.data as Record<string, unknown> | undefined;
          const notificationData =
            message.notification ??
            (message.data && typeof message.data === "object" && "id" in message.data
              ? (message.data as Notification)
              : dataObj?.notification) ??
            (raw && typeof raw === "object" && "id" in raw && "title" in raw
              ? (raw as unknown as Notification)
              : undefined);
          const unreadCount =
            typeof message.unread_count === "number"
              ? message.unread_count
              : typeof (message.data as Record<string, unknown>)?.unread_count ===
                  "number"
                ? (message.data as { unread_count: number }).unread_count
                : undefined;

          log("[WebSocket] 📩 Message", {
            raw: raw,
            msgType: msgType || "(none)",
            hasNotification: !!notificationData,
            unreadCount,
          });

          if (notificationData && onNotificationRef.current) {
            onNotificationRef.current(
              notificationData as unknown as Notification
            );
          }
          if (
            typeof unreadCount === "number" &&
            onUnreadCountUpdateRef.current
          ) {
            onUnreadCountUpdateRef.current(unreadCount);
          }

          if (!notificationData && typeof unreadCount !== "number") {
            if (msgType) {
              log("[WebSocket] Unhandled message type:", msgType);
            }
          }
        } catch (error) {
          console.error("[WebSocket] Parse error:", error, "raw:", event.data);
        }
      };

      ws.onerror = (error) => {
        console.error("[WebSocket] ❌ Error event", {
          error,
          readyState: ws.readyState,
        });
      };

      ws.onclose = (event) => {
        isConnectingRef.current = false;
        wsRef.current = null;

        const closeReasons: Record<number, string> = {
          1000: "Normal closure",
          1001: "Going away",
          1002: "Protocol error",
          1003: "Unsupported data",
          1005: "No status",
          1006: "Abnormal closure",
          1011: "Server error",
        };

        log("[WebSocket] 🔌 Closed", {
          code: event.code,
          reason: event.reason || closeReasons[event.code] || "Unknown",
          wasClean: event.wasClean,
          isMounted: isMountedRef.current,
          enabled: enabledRef.current,
          willReconnect:
            event.code !== 1000 &&
            isMountedRef.current &&
            enabledRef.current &&
            reconnectAttemptsRef.current < maxReconnectAttempts,
        });

        if (
          event.code !== 1000 &&
          isMountedRef.current &&
          enabledRef.current &&
          reconnectAttemptsRef.current < maxReconnectAttempts
        ) {
          reconnectAttemptsRef.current += 1;
          const delay =
            reconnectDelay * Math.pow(2, reconnectAttemptsRef.current - 1);

          log(
            `[WebSocket] 🔄 Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})`
          );

          reconnectTimeoutRef.current = setTimeout(() => {
            log("[WebSocket] Reconnect timeout fired");
            if (isMountedRef.current && enabledRef.current) {
              connect();
            } else {
              log("[WebSocket] Reconnect cancelled: unmounted or disabled");
            }
          }, delay);
        }
      };

      wsRef.current = ws;
    } catch (error) {
      isConnectingRef.current = false;
      console.error("[WebSocket] Failed to create connection:", error);
    }
  }, []);

  const disconnect = useCallback(() => {
    log("[WebSocket] disconnect() called", {
      hasPendingReconnect: !!reconnectTimeoutRef.current,
      hasWs: !!wsRef.current,
      readyState: wsRef.current?.readyState,
    });

    isConnectingRef.current = false;

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
      log("[WebSocket] Cleared reconnect timeout");
    }

    if (wsRef.current) {
      const state = wsRef.current.readyState;
      wsRef.current.close(1000, "Manual disconnect");
      wsRef.current = null;
      log("[WebSocket] Closed manually", { previousState: state });
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    log("[WebSocket] useEffect run", { enabled });

    if (!enabled) {
      log("[WebSocket] Disabled: disconnecting");
      disconnect();
      return;
    }

    connect();

    return () => {
      isMountedRef.current = false;
      log("[WebSocket] Cleanup: unmounting");
      disconnect();
    };
  }, [enabled, connect, disconnect]);

  return {
    connect,
    disconnect,
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  };
};

