import { request } from "../http";
import type { Checkout } from "../types/payments";
import type {
  RegistrationWindowResponse,
  MembershipApplicationRequest,
  MembershipApplicationResponse,
} from "../types/registration";

export const registration = {
  getWindow: () => request<RegistrationWindowResponse>("/registration/window"),

  startPayment: (input: { email: string; monthly_subscription?: number }) =>
    request<Checkout>("/registration/intent", { method: "POST", body: input }),

  apply: (data: MembershipApplicationRequest) =>
    request<MembershipApplicationResponse>("/registration/apply", { method: "POST", body: data }),
};

export default registration;
