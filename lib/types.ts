import type { IconName, Tone } from "@/components/ui";
import { formatDate } from "@/lib/utils/format";

// ── Payments ─────────────────────────────────────────────────────────────────

/** What the server says to open the Paystack checkout with. */
export interface Checkout {
  reference: string;
  email: string;
  /** Naira. */
  amount: number;
  amount_kobo: number;
  currency: "NGN";
  expires_at: string;
}

// ── Auth, Profile & Sign-Up ──────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  role: "admin" | "member";
  email_verified: boolean;
}

export interface UserPreferences {
  theme?: "light" | "dark" | "system";
  notifications_enabled?: boolean;
  notification_types?: {
    payments?: boolean;
    loans?: boolean;
    announcements?: boolean;
    messages?: boolean;
  };
}

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  address: string | null;
  bank_name: string | null;
  bank_account: string | null;
  bank_code: string | null;
  next_of_kin: string | null;
  role: "admin" | "member";
  status: "pending" | "active" | "suspended";
  member_no: string | null;
  avatar_url: string | null;
  preferences: UserPreferences;
  created_at: string;
  updated_at: string | null;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: User;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface UpdateProfileRequest {
  full_name?: string;
  phone?: string;
  address?: string;
  bank_name?: string;
  bank_account?: string;
  bank_code?: string;
  next_of_kin?: string;
  avatar_url?: string;
}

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

export interface SignUpData {
  email: string;
  password: string;
  full_name: string;
  sex: string;
  date_of_birth: string;
  phone: string;
  whatsapp_number: string;
  marital_status: string;
  address: string;
  id_card_number: string;
  next_of_kin: string;
  place_of_work: string;
  type_of_business: string;
  bank_name: string;
  bank_account: string;
  bank_code: string;
  referred_by: string;
  monthly_subscription: string;
  avatar_url?: string;
  signature?: string;
}

export type SignUpErrors = Partial<Record<keyof SignUpData, string>> & {
  terms?: string;
  general?: string;
};

export type SignUpStep = 1 | 2 | 3 | 4 | 5 | 6;

// ── Registration ─────────────────────────────────────────────────────────────

export type RegistrationClosedReason =
  "no_window" | "not_yet_open" | "period_ended" | "at_capacity" | "closed_by_admin";

export interface RegistrationWindow {
  name: string;
  opens_at: string;
  closes_at: string;
  registration_fee: number;
  social_fee: number;
  total_due: number;
  min_monthly_subscription: number;
  max_monthly_subscription: number;
  slots_remaining: number | null;
}

export interface RegistrationWindowResponse {
  is_open: boolean;
  reason: RegistrationClosedReason | null;
  window: RegistrationWindow | null;
  last_window: { name: string; opens_at: string; closes_at: string } | null;
}

export interface MembershipApplicationRequest {
  email: string;
  password: string;
  full_name: string;
  sex?: string;
  date_of_birth?: string;
  phone: string;
  whatsapp_number?: string;
  marital_status?: string;
  address: string;
  id_card_number?: string;
  next_of_kin?: string;
  place_of_work?: string;
  type_of_business?: string;
  bank_name: string;
  bank_account: string;
  bank_code: string;
  referred_by?: string;
  monthly_subscription?: number;
  avatar_url?: string;
  signature?: string;
  payment_reference: string;
}

export interface MembershipApplicationResponse {
  message: string;
  user_id: string;
  email: string;
  member_status: "pending";
}

// ── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardMember {
  full_name: string;
  member_no: string | null;
  status: "pending" | "active" | "suspended";
  avatar_url: string;
}

export interface DashboardSummary {
  member: DashboardMember;
  total_savings: number;
  owed_back: number;
  paid_this_month: boolean;
  current_month: string;
  active_loan: {
    id: string;
    amount: number;
    balance: number;
    status: string;
    next_payment_date: string;
    next_payment_amount: number;
  } | null;
  recent_transactions: {
    id: string;
    type: string;
    category: "savings" | "loan";
    title?: string;
    amount: number;
    date: string;
    status: string;
  }[];
  announcements: {
    id: string;
    title: string;
    body: string;
    created_at: string;
  }[];
}

export type ApiDashboardSummary = Omit<
  DashboardSummary,
  "total_savings" | "owed_back" | "recent_transactions" | "announcements"
> &
  Partial<
    Pick<DashboardSummary, "total_savings" | "owed_back" | "recent_transactions" | "announcements">
  >;

export const transformDashboardSummary = (raw: ApiDashboardSummary): DashboardSummary => ({
  ...raw,
  total_savings: raw.total_savings || 0,
  owed_back: raw.owed_back || 0,
  recent_transactions: raw.recent_transactions || [],
  announcements: raw.announcements || [],
});

// ── Contributions ────────────────────────────────────────────────────────────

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

export interface ContributionListResponse {
  data: Contribution[];
  total: number;
  page: number;
  limit: number;
  totalBalance: number;
  yearBalance: number;
  allocationTotals: ContributionAllocation;
}

const CONTRIBUTION_STATUS_MAP: Record<string, ContributionStatus> = {
  success: "verified",
  pending: "pending",
  failed: "rejected",
};

export const transformContribution = (c: ApiContribution): Contribution => {
  const created_at = c.created_at || `${c.month}-01T00:00:00.000Z`;
  return {
    id: c.id || c.transaction_ref,
    amount: c.amount,
    month: c.month,
    status: CONTRIBUTION_STATUS_MAP[c.payment_status] ?? "pending",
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

// ── Loans ────────────────────────────────────────────────────────────────────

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

const LOAN_TYPE_LABELS: Record<LoanType, string> = {
  emergency: "Emergency",
  personal: "Personal",
  housing: "Housing",
  education: "Education",
  business: "Business",
};

const LOAN_STATUS_MAP: Record<string, LoanStatus> = {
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
  const type: LoanType = api.type in LOAN_TYPE_LABELS ? api.type : "personal";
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
    title: `${LOAN_TYPE_LABELS[type]} loan`,
    loanId: api.id.slice(0, 8).toUpperCase(),
    totalAmount,
    remainingBalance,
    status:
      (api.status && LOAN_STATUS_MAP[api.status]) ||
      (remainingBalance <= 0 ? "completed" : "on_track"),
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

// ── Notifications ────────────────────────────────────────────────────────────

export type NotificationType =
  "loan" | "contribution" | "dividend" | "security" | "meeting" | "announcement";

export interface ApiNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
  action: { label: string; url: string } | null;
}

export interface ApiNotificationListResponse {
  notifications: ApiNotification[];
  meta: { page: number; limit: number; total: number; total_pages: number; unread_count: number };
}

export interface ApiNotificationPreferences {
  push_enabled: boolean;
  categories: Record<NotificationType, boolean>;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  action?: { label: string; route: string };
}

export interface NotificationListPage {
  notifications: Notification[];
  page: number;
  totalPages: number;
  total: number;
  unreadCount: number;
}

export interface NotificationPreferences {
  pushEnabled: boolean;
  categories: Record<NotificationType, boolean>;
}

export const DEFAULT_PREFERENCES: NotificationPreferences = {
  pushEnabled: true,
  categories: {
    loan: true,
    contribution: true,
    dividend: true,
    security: true,
    meeting: true,
    announcement: true,
  },
};

export const transformNotification = (api: ApiNotification): Notification => ({
  id: api.id,
  type: api.type,
  title: api.title,
  message: api.body,
  timestamp: api.created_at,
  isRead: api.read,
  action: api.action ? { label: api.action.label, route: api.action.url } : undefined,
});

export const transformListResponse = (api: ApiNotificationListResponse): NotificationListPage => ({
  notifications: (api.notifications || []).map(transformNotification),
  page: api.meta.page,
  totalPages: api.meta.total_pages,
  total: api.meta.total,
  unreadCount: api.meta.unread_count,
});

export const transformPreferences = (api: ApiNotificationPreferences): NotificationPreferences => ({
  pushEnabled: api.push_enabled,
  categories: { ...DEFAULT_PREFERENCES.categories, ...api.categories },
});

export const serializePreferencesPatch = (
  patch: Partial<NotificationPreferences>,
): Partial<ApiNotificationPreferences> => ({
  ...(patch.pushEnabled !== undefined ? { push_enabled: patch.pushEnabled } : {}),
  ...(patch.categories !== undefined ? { categories: patch.categories } : {}),
});

export function getRelativeTime(isoTimestamp: string): string {
  const then = new Date(isoTimestamp).getTime();
  if (Number.isNaN(then)) return "";
  const mins = Math.floor((Date.now() - then) / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(isoTimestamp, { day: "numeric", month: "short" });
}
