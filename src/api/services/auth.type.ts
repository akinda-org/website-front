// Types for authentication API

/** Push notification platform reported by the native Flutter WebView wrapper. */
export type PushPlatform = "ios" | "android";

/**
 * Push notification fields appended to auth requests when the app runs inside
 * the Flutter WebView. Omitted entirely in a normal browser.
 */
export interface PushTokenFields {
  fcm_token: string;
  platform: PushPlatform;
}

/** Body for `POST /auth/device-token`. */
export interface DeviceTokenRequest {
  fcm_token: string;
  platform: PushPlatform;
}

/** Body for `POST /auth/logout`. */
export interface LogoutRequest {
  fcm_token?: string;
}

export interface Session {
  created_at: string;
  expires_at: string;
  id: string;
  ip_address: string;
  is_active: boolean;
  refresh_expires_at: string;
  refresh_token: string;
  token: string;
  user_agent: string;
  user_id: string;
}

export interface User {
  bio: string;
  birth_date: string;
  client_type_id: string;
  company: string;
  created_at: string;
  email: string;
  email_verified: boolean;
  failed_login_attempts: number;
  first_name: string;
  gender: string;
  id: string;
  image: string;
  is_active: boolean;
  last_login: string;
  last_name: string;
  linkedin: string;
  locked_until: string;
  login: string;
  note: string;
  password_changed_at: string;
  phone: string;
  phone_verified: boolean;
  pinfl: string;
  role_id: string;
  surname: string;
  tags: string[];
  twitter: string;
  two_factor_enabled: boolean;
  updated_at: string;
  website: string;
}

// Request types
export interface RegisterRequest {
  email: string;
  first_name: string;
  password: string;
  /** Present only inside the Flutter WebView. */
  fcm_token?: string;
  /** Present only inside the Flutter WebView. */
  platform?: PushPlatform;
}

export interface LoginRequest {
  login: string;
  password: string;
  /** When true, backend issues longer-lived access (30d) and refresh (30d) tokens. */
  remember_me?: boolean;
  /** Present only inside the Flutter WebView. */
  fcm_token?: string;
  /** Present only inside the Flutter WebView. */
  platform?: PushPlatform;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyEmailRequest {
  email: string;
  otp: string;
}

export interface CheckOtpForgotPasswordRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordOtpRequest {
  email: string;
  new_password: string;
  otp: string;
}

// Response types
export interface AuthResponse {
  message: string;
  session: Session;
  user: User;
}

export interface AuthResponseRegister {
  data?: {
    message?: string;
  };
  error?: string;
  /** Present on failed register responses. */
  message?: string;
  success: boolean;
}

export interface LoginResponseData {
  session: Session;
  user: User;
}

export interface LoginApiResponse {
  data?: LoginResponseData;
  error?: string;
  /** Present on failed login responses. */
  message?: string;
  success?: boolean;
}

export interface ForgotPasswordResponse {
  data: string;
  error: string;
  message: string;
  success: boolean;
}

export interface VerifyEmailResponse {
  message: string;
  session: {
    created_at: string;
    expires_at: string;
    id: string;
    ip_address: string;
    is_active: boolean;
    refresh_expires_at: string;
    refresh_token: string;
    token: string;
    user_agent: string;
    user_id: string;
  };
  user: {
    bio: string;
    client_type_id: string;
    created_at: string;
    email: string;
    first_name: string;
    gender: string;
    id: string;
    image: string;
    is_active: boolean;
    last_login: string;
    last_name: string;
    login: string;
    password_changed_at: string;
    phone: string;
    phone_verified: boolean;
    role_id: string;
    surname: string;
    tags: string[];
    updated_at: string;
  };
}

export interface CheckOtpForgotPasswordResponse {
  data: string;
  error: string;
  message: string;
  success: boolean;
}

export interface ResetPasswordOtpResponse {
  data: string;
  error: string;
  message: string;
  success: boolean;
}

// Google Auth types
export interface GoogleAuthRequest {
  id_token: string;
  /** Present only inside the Flutter WebView. */
  fcm_token?: string;
  /** Present only inside the Flutter WebView. */
  platform?: PushPlatform;
}

export interface GoogleAuthResponse {
  data: {
    message: string;
    session: Session;
    user: User;
  };
}

// Apple Auth types
export interface AppleAuthRequest {
  id_token: string;
  remember_me?: boolean;
  /** Present only inside the Flutter WebView. */
  fcm_token?: string;
  /** Present only inside the Flutter WebView. */
  platform?: PushPlatform;
}

export interface AppleAuthResponse {
  data: {
    message: string;
    session: Session;
    user: User;
  };
}
