import { ApiError } from "@/lib/http";

export const refusalReason = (error: unknown): string | undefined =>
  error instanceof ApiError && error.body && typeof error.body === "object"
    ? (error.body as { reason?: string }).reason
    : undefined;

export const couldNotStart = (error: unknown): string =>
  error instanceof ApiError
    ? error.message
    : "We could not start the payment. Please try again.";

export const beingChecked = (reference: string): string =>
  "We received your payment. The office is checking it and will add it to your account. " +
  `You do not need to pay again. Your reference is ${reference}`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const RETRY_DELAYS_MS = [400, 1000, 2000];

/**
 * Ask the server to check a payment with progressive backoff (400ms -> 1s -> 2s).
 */
export async function verifyWithRetry<T extends { verified: boolean; beingChecked: boolean }>(
  verify: () => Promise<T>,
  waitMs?: number,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const isLast = attempt === 2;
    try {
      const result = await verify();
      if (result.verified || result.beingChecked || isLast) return result;
    } catch (error) {
      if (isLast) throw error;
    }
    await wait(waitMs ?? RETRY_DELAYS_MS[attempt] ?? 2000);
  }
}
