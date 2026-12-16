import type { IconName } from "@/components/common/Icon";
import type { Tone } from "@/components/common/IconTile";
import { formatDate } from "@/lib/utils/format";

export type LoanType = "emergency" | "personal" | "housing" | "education" | "business";
export type LoanStatus = "on_track" | "pending" | "completed" | "overdue" | "rejected";

export interface Loan {
  id: string;
  type: LoanType;
  purpose: string;
  title: string;
  loanId: string;
  totalAmount: number;
  remainingBalance: number;
  status: LoanStatus;
  progress: number;
  nextPayment: { date: string; amount: number; daysLeft: number };
  interestRate: number;
  termMonths: number;
  monthlyPayment: number;
  startDate: string;
}

export interface LoanTypeConfig {
  id: LoanType;
  label: string;
  icon: IconName;
  tone: Tone;
}

export interface ApiLoanGuarantor {
  position: number;
  full_name: string;
  bank_name: string;
  bank_account: string;
  phone: string;
  signed_at: string | null;
}

export interface ApiLoanInstallment {
  installment_no: number;
  due_on: string;
  amount: number;
  paid_amount: number;
  status: "pending" | "paid" | "late";
}

export interface ApiLoan {
  id: string;
  member_id?: string;
  amount_requested: number;
  amount_approved?: number | null;
  balance?: number | null;
  monthly_repayment?: number | null;
  interest_rate?: number | null;
  tenure_months?: number | null;
  purpose: string;
  type: LoanType;
  status?: string;
  due_date?: string | null;
  disbursed_at?: string | null;
  created_at?: string;
  updated_at?: string;
  amount_in_words?: string | null;
  applicant_address?: string | null;
  applicant_bank_name?: string | null;
  applicant_bank_account?: string | null;
  applicant_phone?: string | null;
  grace_months?: number;
  first_installment_on?: string | null;
  approved_at?: string | null;
  bond_url?: string | null;
  bond_cancelled_at?: string | null;
  loan_guarantors?: ApiLoanGuarantor[];
  loan_installments?: ApiLoanInstallment[];
}

export interface ApiLoansResponse {
  loans?: ApiLoan[];
}

export interface LoanTerms {
  interest_rate: number;
  min_amount: number;
  max_amount: number;
  savings_multiple: number | null;
  min_contribution_months: number;
  min_tenure_months: number;
  max_tenure_months: number;
}

export interface InsufficientContributionsError {
  success: false;
  reason: "insufficient_contributions";
  eligibility: { verified_count: number; required_count: number; short_by: number };
}

export interface ActiveLoanExistsError {
  success: false;
  reason: "active_loan_exists";
  active_loan_id: string;
}

export type LoanApplicationError = InsufficientContributionsError | ActiveLoanExistsError;
export type LoanApplicationReason = LoanApplicationError["reason"];

const TYPE_LABELS: Record<LoanType, string> = {
  emergency: "Emergency",
  personal: "Personal",
  housing: "Housing",
  education: "Education",
  business: "Business",
};

const STATUS_MAP: Record<string, LoanStatus> = {
  approved: "on_track",
  disbursed: "on_track",
  repaying: "on_track",
  closed: "completed",
  rejected: "rejected",
  pending: "pending",
  under_review: "pending",
  disbursement_failed: "pending",
};

const formatDisplayDate = (iso?: string | null): string =>
  iso && !Number.isNaN(new Date(iso).getTime()) ? formatDate(iso) : "";

const daysUntil = (iso?: string | null): number => {
  const due = iso ? new Date(iso).getTime() : NaN;
  return Number.isNaN(due) ? 0 : Math.max(0, Math.ceil((due - Date.now()) / 86_400_000));
};

export function transformLoan(api: ApiLoan): Loan {
  const type: LoanType = api.type in TYPE_LABELS ? api.type : "personal";
  const totalAmount = api.amount_approved ?? api.amount_requested ?? 0;
  const remainingBalance = api.balance ?? totalAmount;
  const progress =
    totalAmount > 0
      ? Math.min(
          100,
          Math.max(0, Math.round(((totalAmount - remainingBalance) / totalAmount) * 100)),
        )
      : 0;

  return {
    id: api.id,
    type,
    purpose: api.purpose || "",
    title: `${TYPE_LABELS[type]} loan`,
    loanId: api.id.slice(0, 8).toUpperCase(),
    totalAmount,
    remainingBalance,
    status:
      (api.status && STATUS_MAP[api.status]) || (remainingBalance <= 0 ? "completed" : "on_track"),
    progress,
    nextPayment: {
      date: formatDisplayDate(api.due_date),
      amount: api.monthly_repayment || 0,
      daysLeft: daysUntil(api.due_date),
    },
    interestRate: api.interest_rate || 0,
    termMonths: api.tenure_months || 0,
    monthlyPayment: api.monthly_repayment || 0,
    startDate: formatDisplayDate(api.created_at),
  };
}

export const transformLoansResponse = (raw: ApiLoansResponse | ApiLoan[]): Loan[] =>
  (Array.isArray(raw) ? raw : raw.loans || []).map(transformLoan);
