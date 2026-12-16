import { authedRequest } from "@/lib/http";
import type { Checkout } from "@/lib/types/payments";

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

export default paymentsApi;
