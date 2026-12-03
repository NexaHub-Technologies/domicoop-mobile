export const SHARES_FIXED = 4000;
export const SOCIAL_FIXED = 1000;
export const MAX_SAVINGS = 46000;
export const STANDARD_MAX = 51000;

// Tier 0 boundary — below this, a contribution is the cooperative's least
// payment tier and is credited 100% to Shares, with no split across
// Social/Savings/Deposit (docs/currency-contract.md).
export const SHARES_BENCHMARK = 6000;

export interface ContributionAllocation {
  shares: number;
  social: number;
  savings: number;
  deposit: number;
}

export interface ContributionAllocationSummary {
  total: number;
  allocation: ContributionAllocation;
  percentages: {
    shares: number;
    social: number;
    savings: number;
    deposit: number;
  };
}

/**
 * A preview of how the server will split a payment. Shares, social and the
 * savings limit are taken once per month, so `already` is what this month's
 * earlier payments put in each pot. The server's split is the one that counts
 * (domicoop-server src/services/contributionAllocation.ts).
 */
export function calculateAllocation(
  amount: number,
  already: Omit<ContributionAllocation, "deposit"> = { shares: 0, social: 0, savings: 0 },
): ContributionAllocation {
  // Tier 0 — the least payment tier. The month's first payment goes to Shares.
  const first = already.shares === 0 && already.social === 0 && already.savings === 0;
  if (first && amount < SHARES_BENCHMARK) {
    return { shares: amount, social: 0, savings: 0, deposit: 0 };
  }

  let left = amount;
  const take = (limit: number, had: number) => {
    const part = Math.min(left, Math.max(0, limit - had));
    left -= part;
    return part;
  };
  const shares = take(SHARES_FIXED, already.shares);
  const social = take(SOCIAL_FIXED, already.social);
  const savings = take(MAX_SAVINGS, already.savings);
  return { shares, social, savings, deposit: left };
}

/** Add up what several payments put in each pot. */
export const sumAllocations = (
  allocations: ContributionAllocation[],
): ContributionAllocation =>
  allocations.reduce(
    (sum, a) => ({
      shares: sum.shares + a.shares,
      social: sum.social + a.social,
      savings: sum.savings + a.savings,
      deposit: sum.deposit + a.deposit,
    }),
    { shares: 0, social: 0, savings: 0, deposit: 0 },
  );

/** An allocation with each part's share of the total, for display. */
export function summarize(allocation: ContributionAllocation): ContributionAllocationSummary {
  const total =
    allocation.shares + allocation.social + allocation.savings + allocation.deposit;
  const percent = (part: number) => (total > 0 ? (part / total) * 100 : 0);

  return {
    total,
    allocation,
    percentages: {
      shares: percent(allocation.shares),
      social: percent(allocation.social),
      savings: percent(allocation.savings),
      deposit: percent(allocation.deposit),
    },
  };
}
