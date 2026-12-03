import { ApiError } from "@/lib/http";

/** The server's short code for why a request was refused, if it gave one. */
export const refusalReason = (error: unknown): string | undefined =>
  error instanceof ApiError && error.body && typeof error.body === "object"
    ? (error.body as { reason?: string }).reason
    : undefined;

/** What to show when the server would not start a payment. Nothing was paid. */
export const couldNotStart = (error: unknown): string =>
  error instanceof ApiError
    ? error.message
    : "We could not start the payment. Please try again.";

/** Shown when the money arrived but the office must look at it first. */
export const beingChecked = (reference: string): string =>
  "We received your payment. The office is checking it and will add it to your account. " +
  `You do not need to pay again. Your reference is ${reference}`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Ask the server to check a payment. Paystack can need a moment to finish
 * after checkout, and the network can drop, so it is asked up to three times.
 */
export async function verifyWithRetry<T extends { verified: boolean; beingChecked: boolean }>(
  verify: () => Promise<T>,
  waitMs = 2500,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const isLast = attempt === 3;
    try {
      const result = await verify();
      if (result.verified || result.beingChecked || isLast) return result;
    } catch (error) {
      if (isLast) throw error;
    }
    await wait(waitMs);
  }
}
