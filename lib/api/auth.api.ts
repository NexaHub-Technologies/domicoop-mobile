import {
  ConfirmPasswordResetRequest,
  ConfirmPasswordResetResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  PasswordResetRequest,
  PasswordResetResponse,
  RefreshResponse,
} from "../types/sign-up";
import { request, authedRequest } from "../http";
import { session } from "../session";

export const auth = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await request<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email, password } as LoginRequest,
    });

    await session.setTokens(response.access_token, response.refresh_token);
    await session.setEmail(email);
    return response;
  },

  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    return await request<RegisterResponse>("/auth/register", {
      method: "POST",
      body: data,
    });
  },

  logout: async (): Promise<{ success: boolean }> => {
    // Best-effort server call: local sign-out must succeed even when offline.
    try {
      return await authedRequest<{ success: boolean }>("/auth/logout", {
        method: "POST",
      });
    } catch {
      return { success: true };
    } finally {
      await session.clearTokens();
    }
  },

  refreshToken: async (refreshToken: string): Promise<RefreshResponse> => {
    const response = await request<RefreshResponse>("/auth/refresh", {
      method: "POST",
      body: { refresh_token: refreshToken },
    });

    await session.setTokens(response.access_token, response.refresh_token);
    return response;
  },

  /** Emails a 6-digit reset code (valid 5 minutes) if the address is registered. */
  requestPasswordReset: async (email: string): Promise<PasswordResetResponse> => {
    return await request<PasswordResetResponse>("/auth/reset-password", {
      method: "POST",
      body: { email } as PasswordResetRequest,
    });
  },

  /**
   * Sets a new password with the emailed code. Fails with 400 "Invalid OTP",
   * or "Too many attempts" once a code has had 3 wrong tries.
   */
  confirmPasswordReset: async (
    email: string,
    otp: string,
    password: string,
  ): Promise<ConfirmPasswordResetResponse> => {
    return await request<ConfirmPasswordResetResponse>("/auth/confirm-reset", {
      method: "POST",
      body: { email, otp, password } as ConfirmPasswordResetRequest,
    });
  },
};

export default auth;
