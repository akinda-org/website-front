// Notification types as const objects (replacing enums for erasable syntax compatibility)
const NotificationTypeValues = {
  NOTIFICATION_TYPE_UNSPECIFIED: 0,
  NOTIFICATION_TYPE_INFO: 1,
  NOTIFICATION_TYPE_WARNING: 2,
  NOTIFICATION_TYPE_ERROR: 3,
} as const;

export type NotificationType =
  (typeof NotificationTypeValues)[keyof typeof NotificationTypeValues];

export const NotificationType = NotificationTypeValues;

const NotificationStatusValues = {
  NOTIFICATION_STATUS_UNSPECIFIED: 0,
  NOTIFICATION_STATUS_SCHEDULED: 1,
  NOTIFICATION_STATUS_SENT: 2,
  NOTIFICATION_STATUS_CANCELLED: 3,
  NOTIFICATION_STATUS_FAILED: 4,
} as const;

export type NotificationStatus =
  (typeof NotificationStatusValues)[keyof typeof NotificationStatusValues];

export const NotificationStatus = NotificationStatusValues;

// Notification types
export interface Notification {
  id: string;
  title: string;
  description: string;
  type: NotificationType;
  status: NotificationStatus;
  send_at: string;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface GetNotificationsQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
}

export interface CreateNotificationRequest {
  title: string;
  description: string;
  send_at: string;
  type: number; // API expects number
}

export interface UpdateNotificationRequest {
  description?: string;
  send_at?: string;
  sent_at?: string | null;
  status?: string; // API expects string
  title?: string;
  type?: number; // API expects number
}

// API Response types
export interface GetNotificationsResponse {
  data: Notification[];
  error: string;
  last_updated: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}

export interface GetNotificationResponse {
  data: Notification;
  error: string;
  message: string;
  success: boolean;
}

export interface CreateNotificationResponse {
  data: Notification;
  error: string;
  message: string;
  success: boolean;
}

export interface UpdateNotificationResponse {
  data: Notification;
  error: string;
  message: string;
  success: boolean;
}

// User notification types
export interface UserNotification {
  is_read: boolean;
  notification: Notification;
  read_at: string | null;
}

export interface GetUserNotificationsQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
}

export interface GetUserNotificationsResponse {
  data: UserNotification[];
  error: string;
  last_updated: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}

export interface UnreadCountResponse {
  data: {
    unread_count: number;
  };
  error: string;
  message: string;
  success: boolean;
}

export interface MarkAsReadResponse {
  data: UserNotification;
  error: string;
  message: string;
  success: boolean;
}

export interface MarkAllAsReadResponse {
  error: string;
  message: string;
  success: boolean;
}

