import { usePaystack } from "react-native-paystack-webview";
import type { Checkout } from "@/lib/types/payments";

export interface PaystackResponse {
  reference: string;
  status: string;
  trans: string;
  transaction: string;
  message: string | undefined;
}

export interface PaymentParams {
  /** From the server: POST /payments/intents or POST /registration/intent. */
  checkout: Checkout;
  /** What the payer sees on the Paystack receipt, such as "Loan repayment". */
  title: string;
  /** Extra lines for the Paystack receipt: label → value. */
  details?: Record<string, string>;
  // Payment verification happens server-side (the API confirms the reference
  // with Paystack) — the client only learns that checkout completed.
  onSuccess: (response: PaystackResponse) => void;
  onCancel: () => void;
  onError?: (error: unknown) => void;
}

/**
 * Opens the Paystack checkout for a payment the server already expects.
 *
 * The reference, email and amount come from the server and are passed on
 * unchanged. Do not make a reference here: the server only credits its own.
 */
export const usePaystackPayment = () => {
  const { popup } = usePaystack();

  const pay = ({ checkout, title, details, onSuccess, onCancel, onError }: PaymentParams) => {
    const fields = { "Payment for": title, ...details };

    popup.checkout({
      // The library puts this between single quotes without escaping it.
      email: checkout.email.replace(/[\\']/g, "\\$&"),
      // Naira: react-native-paystack-webview multiplies by 100 itself
      // (docs/currency-contract.md §3).
      amount: checkout.amount,
      reference: checkout.reference,
      metadata: {
        custom_fields: Object.entries(fields).map(([label, value]) => ({
          display_name: label,
          variable_name: label.toLowerCase().replace(/[^a-z0-9]+/g, "_"),
          value,
        })),
      },
      onSuccess: (response: any) => onSuccess(response),
      onCancel: () => onCancel(),
      onError: (error) => {
        console.error("Payment Error:", error);
        onError?.(error);
      },
    });
  };

  return { pay };
};

export default usePaystackPayment;
