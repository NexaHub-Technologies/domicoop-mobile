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

type UpdatedProfile = Profile & { bank_usable_from: string | null };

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
    authedRequest<UpdatedProfile>("/members/me", {
      method: "PATCH",
      body: data,
      ...(confirmToken && { headers: { "x-money-confirm": confirmToken } }),
    }),
};

export default members;
