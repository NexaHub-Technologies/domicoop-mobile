export type ContributionStatus = "pending" | "verified" | "rejected";
export type PaymentStatus = "success" | "pending" | "failed";

export interface Contribution {
  id: string;
  amount: number;
  month: string;
  status: ContributionStatus;
  proof_url?: string;
  notes?: string;
  /** How the server split this payment. */
  allocation: ContributionAllocation;
  created_at: string;
  updated_at: string;
}

export interface ApiContribution {
  id: string;
  amount: number;
  shares: number | null;
  social: number | null;
  savings: number | null;
  deposit: number | null;
  year: number;
  month: string;
  transaction_ref: string;
  member_no: string;
  member_email: string;
  payment_method: string;
  payment_status: PaymentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  transactions: any[];
}

export interface ApiContributionsResponse {
  contributions: ApiContribution[];
  total_balance: number;
  total_shares?: number;
  total_social?: number;
  total_savings?: number;
  total_deposit?: number;
  year_balance: number;
  monthly_breakdown: Record<string, number>;
}

export interface CreateContributionInput {
  amount: number;
  month: string;
  proof_url?: string;
  notes?: string;
}

export interface GetContributionsParams {
  year?: number;
  month?: string;
  page?: number;
  limit?: number;
}

export interface ContributionListResponse {
  data: Contribution[];
  total: number;
  page: number;
  limit: number;
  totalBalance: number;
  yearBalance: number;
  /** What the member has in each pot, from the server. */
  allocationTotals: ContributionAllocation;
}

export interface ContributionAllocation {
  shares: number;
  social: number;
  savings: number;
  deposit: number;
}

// Sent to POST /contributions/verify. The month and amount were fixed when the
// payment was started (POST /payments/intents); the server checks the
// reference with Paystack and creates the contribution.
export interface VerifyContributionInput {
  reference: string;
}

// Envelope returned by POST /contributions/verify.
export interface VerifyContributionResponse {
  verified: boolean;
  contribution?: ApiContribution;
  // Paystack charge status when verified is false — safe to retry.
  status?: string;
  // True when the server had already handled this reference (a repeat call).
  already_processed?: boolean;
  // "being_checked": the money arrived but the office must look at it first.
  reason?: string;
}

export function mapPaymentStatusToContributionStatus(
  paymentStatus: PaymentStatus | string,
): ContributionStatus {
  switch (paymentStatus) {
    case "success":
      return "verified";
    case "pending":
      return "pending";
    case "failed":
      return "rejected";
    default:
      return "pending";
  }
}

export function transformContribution(apiContribution: ApiContribution): Contribution {
  const contributionId = apiContribution.id || apiContribution.transaction_ref;
  const createdAt = apiContribution.created_at || `${apiContribution.month}-01T00:00:00.000Z`;
  const updatedAt = apiContribution.updated_at || createdAt;

  return {
    id: contributionId,
    // API amounts are naira — kobo→naira happens once, at Paystack verification.
    amount: apiContribution.amount,
    month: apiContribution.month,
    status: mapPaymentStatusToContributionStatus(apiContribution.payment_status),
    allocation: {
      shares: Number(apiContribution.shares ?? 0),
      social: Number(apiContribution.social ?? 0),
      savings: Number(apiContribution.savings ?? 0),
      deposit: Number(apiContribution.deposit ?? 0),
    },
    created_at: createdAt,
    updated_at: updatedAt,
  };
}

export function transformContributionsResponse(
  apiResponse: ApiContributionsResponse,
): ContributionListResponse {
  const contributions = (apiResponse.contributions || []).map(transformContribution);

  return {
    data: contributions,
    total: apiResponse.contributions?.length || 0,
    page: 0,
    limit: 0,
    totalBalance: apiResponse.total_balance || 0,
    yearBalance: apiResponse.year_balance || 0,
    allocationTotals: {
      shares: apiResponse.total_shares || 0,
      social: apiResponse.total_social || 0,
      savings: apiResponse.total_savings || 0,
      deposit: apiResponse.total_deposit || 0,
    },
  };
}
