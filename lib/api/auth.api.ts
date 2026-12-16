import {
  ConfirmPasswordResetResponse,
  LoginResponse,
  PasswordResetResponse,
  RefreshResponse,
} from "../types/sign-up";
import { request, authedRequest } from "../http";
import { session } from "../session";

export const auth = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const res = await request<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    await Promise.all([
      session.setTokens(res.access_token, res.refresh_token),
      session.setEmail(email),
    ]);
    return res;
  },

  logout: async (): Promise<{ success: boolean }> => {
    try {
      return await authedRequest<{ success: boolean }>("/auth/logout", { method: "POST" });
    } catch {
      return { success: true };
    } finally {
      await session.clearTokens();
    }
  },

  refreshToken: async (refresh_token: string): Promise<RefreshResponse> => {
    const res = await request<RefreshResponse>("/auth/refresh", {
      method: "POST",
      body: { refresh_token },
    });
    await session.setTokens(res.access_token, res.refresh_token);
    return res;
  },

  confirmPassword: async (password: string): Promise<string> =>
    (
      await authedRequest<{ confirm_token: string }>("/auth/confirm-password", {
        method: "POST",
        body: { password },
      })
    ).confirm_token,

  changePassword: async (current_password: string, new_password: string): Promise<void> => {
    const refresh_token = await session.getRefreshToken();
    await authedRequest("/auth/change-password", {
      method: "POST",
      body: { current_password, new_password, ...(refresh_token ? { refresh_token } : {}) },
    });
  },

  requestPasswordReset: (email: string) =>
    request<PasswordResetResponse>("/auth/reset-password", { method: "POST", body: { email } }),

  confirmPasswordReset: (email: string, otp: string, password: string) =>
    request<ConfirmPasswordResetResponse>("/auth/confirm-reset", {
      method: "POST",
      body: { email, otp, password },
    }),
};

export default auth;
