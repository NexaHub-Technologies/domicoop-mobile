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
