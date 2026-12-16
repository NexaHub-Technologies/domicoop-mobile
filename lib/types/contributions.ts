export type ContributionStatus = "pending" | "verified" | "rejected";
export type PaymentStatus = "success" | "pending" | "failed";

export interface ContributionAllocation {
  shares: number;
  social: number;
  savings: number;
  deposit: number;
}

export interface Contribution {
  id: string;
  amount: number;
  month: string;
  status: ContributionStatus;
  proof_url?: string;
  notes?: string;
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
  transactions: unknown[];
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
  allocationTotals: ContributionAllocation;
}

export interface VerifyContributionInput {
  reference: string;
}

export interface VerifyContributionResponse {
  verified: boolean;
  contribution?: ApiContribution;
  status?: string;
  already_processed?: boolean;
  reason?: string;
}

const STATUS_MAP: Record<string, ContributionStatus> = {
  success: "verified",
  pending: "pending",
  failed: "rejected",
};

export const mapPaymentStatusToContributionStatus = (
  s: PaymentStatus | string,
): ContributionStatus => STATUS_MAP[s] ?? "pending";

export const transformContribution = (c: ApiContribution): Contribution => {
  const created_at = c.created_at || `${c.month}-01T00:00:00.000Z`;
  return {
    id: c.id || c.transaction_ref,
    amount: c.amount,
    month: c.month,
    status: mapPaymentStatusToContributionStatus(c.payment_status),
    allocation: {
      shares: Number(c.shares ?? 0),
      social: Number(c.social ?? 0),
      savings: Number(c.savings ?? 0),
      deposit: Number(c.deposit ?? 0),
    },
    created_at,
    updated_at: c.updated_at || created_at,
  };
};

export const transformContributionsResponse = (
  res: ApiContributionsResponse,
): ContributionListResponse => {
  const data = (res.contributions || []).map(transformContribution);
  return {
    data,
    total: data.length,
    page: 0,
    limit: 0,
    totalBalance: res.total_balance || 0,
    yearBalance: res.year_balance || 0,
    allocationTotals: {
      shares: res.total_shares || 0,
      social: res.total_social || 0,
      savings: res.total_savings || 0,
      deposit: res.total_deposit || 0,
    },
  };
};
