import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  registerUser,
  loginUser,
  forgotPassword,
  verifyEmail,
  checkOtpForgotPassword,
  resetPasswordOtp,
} from "./auth.api";
import { setAccessToken } from "../auth/authService";
import type {
  RegisterRequest,
  LoginRequest,
  ForgotPasswordRequest,
  VerifyEmailRequest,
  AuthResponse,
  VerifyEmailResponse,
  CheckOtpForgotPasswordRequest,
  ResetPasswordOtpRequest,
} from "./auth.type";

// Query keys
export const authKeys = {
  all: ["auth"] as const,
  user: () => [...authKeys.all, "user"] as const,
  session: () => [...authKeys.all, "session"] as const,
};

// Register mutation
export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterRequest) => registerUser(data),
    onSuccess: (response: AuthResponse) => {
      // Store access token
      setAccessToken(response.session.token);

      // Store user data
      localStorage.setItem("user", JSON.stringify(response.user));

      // Invalidate and refetch user data
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
      queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
    onError: (error) => {
      console.error("Registration failed:", error);
    },
  });
};

// Login mutation
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginRequest) => loginUser(data),
    onSuccess: (response: AuthResponse) => {
      // Store access token
      setAccessToken(response.session.token);

      // Store user data
      localStorage.setItem("user", JSON.stringify(response.user));

      // Invalidate and refetch user data
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
      queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
    onError: (error) => {
      console.error("Login failed:", error);
    },
  });
};

// Forgot password mutation
export const useForgotPassword = () => {
  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) => forgotPassword(data),
    onError: (error) => {
      console.error("Forgot password failed:", error);
    },
  });
};

// Verify email mutation
export const useVerifyEmail = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: VerifyEmailRequest) => verifyEmail(data),
    onSuccess: (response: VerifyEmailResponse) => {
      // Store access token
      setAccessToken(response.session.token);

      // Store user data
      localStorage.setItem("user", JSON.stringify(response.user));

      // Invalidate and refetch user data
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
      queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
    onError: (error) => {
      console.error("Email verification failed:", error);
    },
  });
};

// Check OTP for forgot password mutation
export const useCheckOtpForgotPassword = () => {
  return useMutation({
    mutationFn: (data: CheckOtpForgotPasswordRequest) =>
      checkOtpForgotPassword(data),
    onError: (error) => {
      console.error("Check OTP for forgot password failed:", error);
    },
  });
};

// Reset password with OTP mutation
export const useResetPasswordOtp = () => {
  return useMutation({
    mutationFn: (data: ResetPasswordOtpRequest) => resetPasswordOtp(data),
    onError: (error) => {
      console.error("Reset password with OTP failed:", error);
    },
  });
};
