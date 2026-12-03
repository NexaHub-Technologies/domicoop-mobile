import { request } from "../http";
import type { Checkout } from "../types/payments";
import type {
  RegistrationWindowResponse,
  MembershipApplicationRequest,
  MembershipApplicationResponse,
} from "../types/registration";

/**
 * Registration portal endpoints.
 *
 * These are unauthenticated by necessity — the caller has no account yet — so
 * they use `request`, not `authedRequest`.
 */
export const registration = {
  /** Whether new members can apply right now, and on what terms. */
  getWindow: async (): Promise<RegistrationWindowResponse> => {
    return await request<RegistrationWindowResponse>("/registration/window");
  },

  /**
   * Start paying the registration fee.
   *
   * The server checks the application first (window open, email free,
   * subscription in range), fixes the price, and keeps the applicant's place
   * for an hour. Open Paystack with exactly what comes back.
   */
  startPayment: async (input: {
    email: string;
    monthly_subscription?: number;
  }): Promise<Checkout> => {
    return await request<Checkout>("/registration/intent", {
      method: "POST",
      body: input,
    });
  },

  /**
   * Submit a paid application.
   *
   * `payment_reference` must be a Paystack reference for a charge that has
   * already completed — the server re-verifies it before creating anything, so
   * calling this before checkout finishes will fail.
   */
  apply: async (
    data: MembershipApplicationRequest,
  ): Promise<MembershipApplicationResponse> => {
    return await request<MembershipApplicationResponse>("/registration/apply", {
      method: "POST",
      body: data,
    });
  },
};

export default registration;
