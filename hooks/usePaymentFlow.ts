import { useCallback, useState } from "react";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { usePaystack } from "react-native-paystack-webview";
import { beingChecked, couldNotStart, verifyWithRetry } from "@/lib/payments";
import type { Checkout } from "@/lib/types";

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
  onSuccess: (response: PaystackResponse) => void;
  onCancel: () => void;
  onError?: (error: unknown) => void;
}

/**
 * Opens the Paystack checkout for a payment the server already expects.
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

export interface PaymentFlowResult {
  title: string;
  message: string;
}

export function usePaymentFlow() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { pay } = usePaystackPayment();
  const [isBusy, setIsBusy] = useState(false);

  const run = useCallback(
    async (opts: {
      start: () => Promise<Checkout>;
      title: string;
      details: Record<string, string>;
      verify: (reference: string) => Promise<{ verified: boolean; beingChecked: boolean }>;
      invalidateKeys: readonly (readonly unknown[])[];
      success: { title: string; message: string; next: string };
      unrecordedMessage: (reference: string) => string;
      cancelMessage: string;
      onVerifyError?: (err: unknown, reference: string) => PaymentFlowResult | null;
      onMessage: (res: PaymentFlowResult) => void;
    }) => {
      setIsBusy(true);
      let checkout: Checkout;
      try {
        checkout = await opts.start();
      } catch (error) {
        setIsBusy(false);
        opts.onMessage({ title: "Payment Not Started", message: couldNotStart(error) });
        return;
      }

      pay({
        checkout,
        title: opts.title,
        details: opts.details,
        onSuccess: async ({ reference }) => {
          let verified = false;
          let checking = false;
          let customErr: PaymentFlowResult | null = null;
          try {
            const res = await verifyWithRetry(() => opts.verify(reference));
            verified = res.verified;
            checking = res.beingChecked;
          } catch (err) {
            customErr = opts.onVerifyError?.(err, reference) ?? null;
          }
          setIsBusy(false);

          if (verified) {
            opts.invalidateKeys.forEach((queryKey) => {
              void queryClient.invalidateQueries({ queryKey });
            });
            router.replace({ pathname: "/success", params: { ...opts.success, reference } });
          } else if (checking) {
            opts.onMessage({ title: "Payment Being Checked", message: beingChecked(reference) });
          } else if (customErr) {
            opts.onMessage(customErr);
          } else {
            opts.onMessage({
              title: "Payment Not Yet Recorded",
              message: opts.unrecordedMessage(reference),
            });
          }
        },
        onCancel: () => {
          setIsBusy(false);
          opts.onMessage({ title: "Payment Cancelled", message: opts.cancelMessage });
        },
        onError: () => {
          setIsBusy(false);
          opts.onMessage({
            title: "Payment Failed",
            message: "There was an error processing your payment. Please try again.",
          });
        },
      });
    },
    [pay, queryClient, router],
  );

  return { isBusy, run };
}
