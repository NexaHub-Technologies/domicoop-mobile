import { authedRequest, ApiError } from "@/lib/http";
import { refusalReason } from "@/lib/payments";
import {
  ApiLoan,
  ApiLoansResponse,
  Loan,
  LoanApplicationError,
  LoanApplicationReason,
  LoanTerms,
  LoanType,
  transformLoan,
  transformLoansResponse,
} from "@/lib/types/loans";

export interface LoanGuarantorInput {
  full_name: string;
  bank_name: string;
  bank_account: string;
  phone: string;
  signature: string;
}

export interface LoanApplicationPayload {
  amount: number;
  purpose: string;
  type: LoanType;
  tenure_months: number;
  applicant_address: string;
  applicant_bank_name: string;
  applicant_bank_account: string;
  applicant_phone: string;
  borrower_signature: string;
  guarantors: LoanGuarantorInput[];
}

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

interface RepaymentResponse {
  success?: boolean;
  reason?: string;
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
      const res = await authedRequest<RepaymentResponse>(`/loans/${loanId}/repayment`, {
        method: "POST",
        body: { reference },
      });
      return { verified: res.success === true, beingChecked: res.reason === "being_checked" };
    } catch (err) {
      const reason = refusalReason(err);
      if (reason === "loan_not_found") throw new RepaymentLoanNotFoundError();
      if (reason === "payment_not_successful") return { verified: false, beingChecked: false };
      throw err;
    }
  },
};

export default loansApi;
