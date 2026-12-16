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
