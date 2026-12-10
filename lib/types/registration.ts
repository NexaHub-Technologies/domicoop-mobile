export type RegistrationClosedReason =
  | "no_window"
  | "not_yet_open"
  | "period_ended"
  | "at_capacity"
  | "closed_by_admin";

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
