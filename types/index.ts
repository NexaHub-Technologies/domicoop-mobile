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

export interface SignUpResponse {
  message: string;
  user_id: string;
  email: string;
}

export type SignUpErrors = Partial<Record<keyof SignUpData, string>> & {
  terms?: string;
  general?: string;
};

export type SignUpStep = 1 | 2 | 3 | 4 | 5 | 6;
