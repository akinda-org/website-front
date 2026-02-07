// Notification types
export interface Notification {
  id: string;
  title: string;
  description: string;
  type: number;
  status: number;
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
  type: string;
}

export interface UpdateNotificationRequest {
  description?: string;
  send_at?: string;
  sent_at?: string | null;
  status?: string;
  title?: string;
  type?: string;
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

