import { Profile, UpdateProfileRequest } from "../types/sign-up";
import { authedRequest } from "../http";

export interface ClosureBlocker {
  code: string;
  message: string;
  amount?: number;
}

export interface ClosureRequest {
  id: string;
  member_id: string;
  reason: string | null;
  status: "pending" | "cancelled" | "rejected" | "closed";
  requested_at: string;
  decided_by: string | null;
  decided_at: string | null;
  admin_note: string | null;
}

export interface ClosureStatus {
  request: ClosureRequest | null;
  blockers: ClosureBlocker[];
}

/** `bank_usable_from`: set when the bank account changed and payouts must wait. */
type UpdatedProfile = Profile & { bank_usable_from: string | null };

export const members = {
  getProfile: async (): Promise<Profile> => {
    return await authedRequest<Profile>("/members/me", {
      method: "GET",
    });
  },

  getClosureStatus: async (): Promise<ClosureStatus> =>
    authedRequest<ClosureStatus>("/members/me/closure-request"),

  requestClosure: async (confirmToken: string, reason = ""): Promise<ClosureStatus> =>
    authedRequest<ClosureStatus>("/members/me/closure-request", {
      method: "POST",
      body: reason.trim() ? { reason: reason.trim() } : {},
      headers: { "x-money-confirm": confirmToken },
    }),

  cancelClosure: async (): Promise<{ request: ClosureRequest }> =>
    authedRequest<{ request: ClosureRequest }>("/members/me/closure-request", { method: "DELETE" }),

  /**
   * Changing the bank account needs `confirmToken`, from auth.confirmPassword.
   * Without it the server answers 403 with reason "confirm_password".
   */
  updateProfile: async (
    data: UpdateProfileRequest,
    confirmToken?: string,
  ): Promise<UpdatedProfile> => {
    return await authedRequest<UpdatedProfile>("/members/me", {
      method: "PATCH",
      body: data,
      ...(confirmToken && { headers: { "x-money-confirm": confirmToken } }),
    });
  },
};

export default members;
