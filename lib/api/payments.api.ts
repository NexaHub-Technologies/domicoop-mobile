import { authedRequest } from "@/lib/http";
import type { Checkout } from "@/lib/types/payments";

/**
 * Every payment starts here. The server writes down who is paying, what for
 * and how much, then gives back the reference to open Paystack with. A payment
 * with any other reference is not credited.
 */
export const paymentsApi = {
  startContribution: (input: {
    amount: number;
    month: string;
    notes?: string;
  }): Promise<Checkout> =>
    authedRequest<Checkout>("/payments/intents", {
      method: "POST",
      body: { purpose: "contribution", ...input },
    }),

  startRepayment: (input: { amount: number; loan_id: string }): Promise<Checkout> =>
    authedRequest<Checkout>("/payments/intents", {
      method: "POST",
      body: { purpose: "loan_repayment", ...input },
    }),
};

export default paymentsApi;
