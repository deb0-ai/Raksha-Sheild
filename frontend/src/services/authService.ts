/**
 * authService.ts
 * Raksha Shield – Authentication API Service Layer
 *
 * All endpoint paths are resolved relative to the base URL configured
 * in apiClient (which reads VITE_API_BASE_URL from .env).
 * Never hardcode full URLs here.
 */

import apiClient from "./apiClient";

// ─── Request / Response Shapes ────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
  remember_me?: boolean;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: string;
    full_name: string;
    email: string;
    phone: string;
    role: "Citizen" | "Police" | "Admin";
    is_verified: boolean;
    avatar_url?: string;
  };
}

// Backend wraps tokens in a nested `tokens` object — this is the raw shape
interface BackendLoginResponse {
  tokens: {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
  };
  user: LoginResponse["user"];
}

export interface RegisterRequest {
  full_name: string;
  email: string;
  phone: string;
  role: "Citizen" | "Police";
  password: string;
  confirm_password: string;
}

export interface RegisterResponse {
  message: string;
  user_id: string;
  email: string;
  requires_verification: boolean;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  otp_sent: boolean;
  expires_in_seconds: number;
}

export interface VerifyOTPRequest {
  email: string;
  otp: string;
  purpose: "password_reset" | "email_verification";
}

export interface VerifyOTPResponse {
  message: string;
  verified: boolean;
  reset_token?: string; // returned for password_reset flow
}

export interface ResetPasswordRequest {
  email: string;
  reset_token: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  message: string;
  success: boolean;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  access_token: string;
  expires_in: number;
}

// ─── Auth API Functions ───────────────────────────────────────────────────────

/**
 * Authenticate with email + password.
 * Backend: POST /auth/login (form-encoded for OAuth2PasswordRequestForm compat)
 */
export const loginUser = async (
  payload: LoginRequest
): Promise<LoginResponse> => {
  // Backend expects JSON { email, password }
  const { data } = await apiClient.post<BackendLoginResponse>("/auth/login", {
    email: payload.email,
    password: payload.password,
  });

  // Flatten backend's nested { tokens: {...}, user } into the flat LoginResponse shape
  return {
    access_token: data.tokens.access_token,
    refresh_token: data.tokens.refresh_token,
    token_type: data.tokens.token_type,
    expires_in: data.tokens.expires_in,
    user: {
      ...data.user,
      phone: data.user.phone ?? "",
    },
  };
};

/**
 * Register a new user account.
 * Backend: POST /auth/register
 */
export const registerUser = async (
  payload: RegisterRequest
): Promise<RegisterResponse> => {
  const { data } = await apiClient.post<RegisterResponse>(
    "/auth/register",
    payload
  );
  return data;
};

/**
 * Send OTP to email for password reset.
 * Backend: POST /auth/forgot-password
 */
export const forgotPassword = async (
  payload: ForgotPasswordRequest
): Promise<ForgotPasswordResponse> => {
  const { data } = await apiClient.post<ForgotPasswordResponse>(
    "/auth/forgot-password",
    payload
  );
  return data;
};

/**
 * Verify 6-digit OTP submitted by user.
 * Backend: POST /auth/verify-otp
 */
export const verifyOTP = async (
  payload: VerifyOTPRequest
): Promise<VerifyOTPResponse> => {
  const { data } = await apiClient.post<VerifyOTPResponse>(
    "/auth/verify-otp",
    payload
  );
  return data;
};

/**
 * Reset user password using the token received after OTP verification.
 * Backend: POST /auth/reset-password
 */
export const resetPassword = async (
  payload: ResetPasswordRequest
): Promise<ResetPasswordResponse> => {
  const { data } = await apiClient.post<ResetPasswordResponse>(
    "/auth/reset-password",
    payload
  );
  return data;
};

/**
 * Exchange a refresh token for a new access token.
 * Backend: POST /auth/refresh
 */
export const refreshAccessToken = async (
  payload: RefreshTokenRequest
): Promise<RefreshTokenResponse> => {
  const { data } = await apiClient.post<RefreshTokenResponse>(
    "/auth/refresh",
    payload
  );
  return data;
};

/**
 * Invalidate the current session server-side.
 * Backend: POST /auth/logout
 */
export const logoutUser = async (): Promise<{ message: string }> => {
  const { data } = await apiClient.post<{ message: string }>("/auth/logout");
  return data;
};

/**
 * Verify email address via token from email link.
 * Backend: GET /auth/verify-email?token=...
 */
export const verifyEmail = async (
  token: string
): Promise<{ message: string; verified: boolean }> => {
  const { data } = await apiClient.get("/auth/verify-email", {
    params: { token },
  });
  return data;
};

/**
 * Resend OTP for verification flows.
 * Backend: POST /auth/resend-otp
 */
export const resendOTP = async (
  email: string,
  purpose: "password_reset" | "email_verification"
): Promise<{ message: string; expires_in_seconds: number }> => {
  const { data } = await apiClient.post("/auth/resend-otp", {
    email,
    purpose,
  });
  return data;
};
