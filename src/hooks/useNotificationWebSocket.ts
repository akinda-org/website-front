import { useEffect, useRef, useCallback } from "react";
import { getAccessToken } from "../api/auth/authService";
import type { Notification } from "../api/services/notification.type";

interface WebSocketMessage {
  type: string;
  data?: Notification;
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
  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000; // 3 seconds

  const connect = useCallback(() => {
    if (!enabled) return;

    const token = getAccessToken();
    if (!token) {
      console.warn("No access token available for WebSocket connection");
      return;
    }

    // Close existing connection if any
    if (wsRef.current) {
      wsRef.current.close();
    }

    try {
      // Determine WebSocket URL
      // In production: wss://test-api.akinda.io/api/v1/notifications/ws
      // In development: might be proxied, so use the API base URL converted to WebSocket protocol
      const apiBaseUrl = "https://test-api.akinda.io/api/v1";
      
      // Convert https:// to wss:// for WebSocket
      const wsBaseUrl = apiBaseUrl.replace(/^https:\/\//, "wss://");
      const wsUrl = `${wsBaseUrl}/notifications/ws?token=${encodeURIComponent(token)}`;
      
      console.log("Connecting to WebSocket:", wsUrl.replace(/token=[^&]+/, "token=***"));
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log("WebSocket connected for notifications");
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);

          switch (message.type) {
            case "notification":
              if (message.data && onNotification) {
                onNotification(message.data);
              }
              break;
            case "unread_count":
              if (
                typeof message.unread_count === "number" &&
                onUnreadCountUpdate
              ) {
                onUnreadCountUpdate(message.unread_count);
              }
              break;
            default:
              console.log("Unknown WebSocket message type:", message.type);
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      ws.onclose = (event) => {
        console.log("WebSocket closed", event.code, event.reason);

        // Only reconnect if it wasn't a manual close and we haven't exceeded max attempts
        if (
          event.code !== 1000 && // Not a normal closure
          reconnectAttemptsRef.current < maxReconnectAttempts &&
          enabled
        ) {
          reconnectAttemptsRef.current += 1;
          const delay =
            reconnectDelay * Math.pow(2, reconnectAttemptsRef.current - 1); // Exponential backoff

          console.log(
            `Reconnecting WebSocket in ${delay}ms (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})`
          );

          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        }
      };

      wsRef.current = ws;
    } catch (error) {
      console.error("Failed to create WebSocket connection:", error);
    }
  }, [enabled, onNotification, onUnreadCountUpdate]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000, "Manual disconnect");
      wsRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (enabled) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [enabled, connect, disconnect]);

  return {
    connect,
    disconnect,
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  };
};

