import { ApiError, authedRequest, request } from "@/lib/http";
import { refusalReason } from "@/lib/payments";
import { session } from "@/lib/session";
import {
  type ApiContribution,
  type ApiContributionsResponse,
  type ApiDashboardSummary,
  type ApiLoan,
  type ApiLoansResponse,
  type ApiNotificationListResponse,
  type ApiNotificationPreferences,
  type Checkout,
  type ClosureBlocker,
  type ClosureRequest,
  type ClosureStatus,
  type Contribution,
  type ContributionListResponse,
  type DashboardSummary,
  type Loan,
  type LoanApplicationError,
  type LoanApplicationPayload,
  type LoanApplicationReason,
  type LoanGuarantorInput,
  type LoanTerms,
  type LoginResponse,
  type MembershipApplicationRequest,
  type MembershipApplicationResponse,
  type NotificationListPage,
  type NotificationPreferences,
  type Profile,
  type RefreshResponse,
  type RegistrationWindowResponse,
  type UpdateProfileRequest,
  serializePreferencesPatch,
  transformContribution,
  transformContributionsResponse,
  transformDashboardSummary,
  transformListResponse,
  transformLoan,
  transformLoansResponse,
  transformPreferences,
} from "@/lib/types";

export type {
  ClosureBlocker,
  ClosureRequest,
  ClosureStatus,
  LoanApplicationPayload,
  LoanGuarantorInput,
};

const isNotDeployed = (err: unknown) => err instanceof ApiError && err.status === 404;

// ── Auth ─────────────────────────────────────────────────────────────────────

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
    request<{ message: string }>("/auth/reset-password", { method: "POST", body: { email } }),

  confirmPasswordReset: (email: string, otp: string, password: string) =>
    request<{ success: boolean }>("/auth/confirm-reset", {
      method: "POST",
      body: { email, otp, password },
    }),
};

// ── Members ──────────────────────────────────────────────────────────────────

export const members = {
  getProfile: () => authedRequest<Profile>("/members/me"),

  getClosureStatus: () => authedRequest<ClosureStatus>("/members/me/closure-request"),

  requestClosure: (confirmToken: string, reason = "") =>
    authedRequest<ClosureStatus>("/members/me/closure-request", {
      method: "POST",
      body: reason.trim() ? { reason: reason.trim() } : {},
      headers: { "x-money-confirm": confirmToken },
    }),

  cancelClosure: () =>
    authedRequest<{ request: ClosureRequest }>("/members/me/closure-request", { method: "DELETE" }),

  updateProfile: (data: UpdateProfileRequest, confirmToken?: string) =>
    authedRequest<Profile & { bank_usable_from: string | null }>("/members/me", {
      method: "PATCH",
      body: data,
      ...(confirmToken && { headers: { "x-money-confirm": confirmToken } }),
    }),
};

// ── Dashboard ────────────────────────────────────────────────────────────────

export const dashboard = {
  getSummary: async (): Promise<DashboardSummary> =>
    transformDashboardSummary(await authedRequest<ApiDashboardSummary>("/dashboard/summary")),
};

// ── Registration ─────────────────────────────────────────────────────────────

export const registration = {
  getWindow: () => request<RegistrationWindowResponse>("/registration/window"),

  startPayment: (input: { email: string; monthly_subscription?: number }) =>
    request<Checkout>("/registration/intent", { method: "POST", body: input }),

  apply: (data: MembershipApplicationRequest) =>
    request<MembershipApplicationResponse>("/registration/apply", { method: "POST", body: data }),
};

// ── Payments ─────────────────────────────────────────────────────────────────

export const paymentsApi = {
  startContribution: (input: { amount: number; month: string; notes?: string }) =>
    authedRequest<Checkout>("/payments/intents", {
      method: "POST",
      body: { purpose: "contribution", ...input },
    }),

  startRepayment: (input: { amount: number; loan_id: string }) =>
    authedRequest<Checkout>("/payments/intents", {
      method: "POST",
      body: { purpose: "loan_repayment", ...input },
    }),
};

// ── Contributions ────────────────────────────────────────────────────────────

export const contributionsApi = {
  getMyContributions: async (params?: {
    year?: number;
    month?: string;
    page?: number;
    limit?: number;
  }): Promise<ContributionListResponse> => {
    const q = new URLSearchParams();
    if (params?.year) q.set("year", String(params.year));
    if (params?.month) q.set("month", params.month);
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const qs = q.toString();
    return transformContributionsResponse(
      await authedRequest<ApiContributionsResponse>(`/contributions/me${qs ? `?${qs}` : ""}`),
    );
  },

  getContribution: async (id: string): Promise<Contribution> =>
    transformContribution(await authedRequest<ApiContribution>(`/contributions/${id}`)),

  verifyContribution: async (data: { reference: string }) => {
    const res = await authedRequest<{
      verified: boolean;
      contribution?: ApiContribution;
      status?: string;
      already_processed?: boolean;
      reason?: string;
    }>("/contributions/verify", {
      method: "POST",
      body: data,
    });
    return {
      verified: res.verified,
      beingChecked: res.reason === "being_checked",
      chargeStatus: res.status,
      contribution: res.contribution ? transformContribution(res.contribution) : null,
    };
  },
};

// ── Loans ────────────────────────────────────────────────────────────────────

export class LoanApplicationRejection extends Error {
  reason: LoanApplicationReason;
  data: LoanApplicationError;
  constructor(reason: LoanApplicationReason, data: LoanApplicationError) {
    super(reason);
    this.name = "LoanApplicationRejection";
    this.reason = reason;
    this.data = data;
  }
}

export class RepaymentLoanNotFoundError extends Error {
  constructor() {
    super("loan_not_found");
    this.name = "RepaymentLoanNotFoundError";
  }
}

export const loansApi = {
  getMyLoans: async (): Promise<Loan[]> =>
    transformLoansResponse(await authedRequest<ApiLoansResponse | ApiLoan[]>("/loans/me")),

  getById: (id: string): Promise<ApiLoan> => authedRequest<ApiLoan>(`/loans/${id}`),

  apply: async (payload: LoanApplicationPayload): Promise<Loan | null> => {
    try {
      const res = await authedRequest<{ loan?: ApiLoan } | ApiLoan>("/loans/apply", {
        method: "POST",
        body: payload,
      });
      const apiLoan = res && "loan" in res ? res.loan : (res as ApiLoan);
      return apiLoan?.id ? transformLoan(apiLoan) : null;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 403 || err.status === 409)) {
        const body = err.body as LoanApplicationError | undefined;
        if (
          body?.reason === "insufficient_contributions" ||
          body?.reason === "active_loan_exists"
        ) {
          throw new LoanApplicationRejection(body.reason, body);
        }
      }
      throw err;
    }
  },

  getTerms: (): Promise<LoanTerms> => authedRequest<LoanTerms>("/loans/terms"),

  verifyRepayment: async (loanId: string, reference: string) => {
    try {
      const res = await authedRequest<{ success?: boolean; reason?: string }>(
        `/loans/${loanId}/repayment`,
        { method: "POST", body: { reference } },
      );
      return { verified: res.success === true, beingChecked: res.reason === "being_checked" };
    } catch (err) {
      const reason = refusalReason(err);
      if (reason === "loan_not_found") throw new RepaymentLoanNotFoundError();
      if (reason === "payment_not_successful") return { verified: false, beingChecked: false };
      throw err;
    }
  },
};

// ── Notifications ────────────────────────────────────────────────────────────

const EMPTY_NOTIFICATION_PAGE: NotificationListPage = {
  notifications: [],
  page: 1,
  totalPages: 1,
  total: 0,
  unreadCount: 0,
};

export const notificationsApi = {
  list: async (page = 1, limit = 20): Promise<NotificationListPage> => {
    try {
      return transformListResponse(
        await authedRequest<ApiNotificationListResponse>(
          `/notifications/me?page=${page}&limit=${limit}`,
        ),
      );
    } catch (err) {
      if (isNotDeployed(err)) return EMPTY_NOTIFICATION_PAGE;
      throw err;
    }
  },

  markRead: (id: string) =>
    authedRequest<{ unread_count: number }>(`/notifications/${id}/read`, {
      method: "PATCH",
      body: {},
    }),

  markAllRead: () =>
    authedRequest<{ unread_count: number }>("/notifications/me/read-all", {
      method: "POST",
      body: {},
    }),

  clearAll: () => authedRequest<void>("/notifications/me", { method: "DELETE" }),

  registerDevice: (token: string, platform: string, deviceName?: string) =>
    authedRequest<void>("/notifications/devices", {
      method: "POST",
      body: { token, platform, device_name: deviceName },
    }),

  unregisterDevice: (token: string) =>
    authedRequest<void>("/notifications/devices/unregister", { method: "POST", body: { token } }),

  getPreferences: async (): Promise<NotificationPreferences | null> => {
    try {
      return transformPreferences(
        await authedRequest<ApiNotificationPreferences>("/notifications/preferences"),
      );
    } catch (err) {
      if (isNotDeployed(err)) return null;
      throw err;
    }
  },

  updatePreferences: async (
    patch: Partial<NotificationPreferences>,
  ): Promise<NotificationPreferences> =>
    transformPreferences(
      await authedRequest<ApiNotificationPreferences>("/notifications/preferences", {
        method: "PATCH",
        body: serializePreferencesPatch(patch),
      }),
    ),
};
