import React from "react";
import { AllocationBar } from "@/components/common/AllocationBar";
import { formatMoney } from "@/lib/utils/format";
import type { ContributionAllocation } from "@/lib/utils/contributionAllocation";
import type { Palette } from "@/constants/theme";

/** The four funds, always in this order and these colours. */
export const FUNDS: { key: keyof ContributionAllocation; label: string; color: keyof Palette }[] = [
  { key: "shares", label: "Shares", color: "primary" },
  { key: "social", label: "Social", color: "terracotta" },
  { key: "savings", label: "Savings", color: "kola" },
  { key: "deposit", label: "Deposit", color: "ochre" },
];

export const fundTotal = (allocation: ContributionAllocation) =>
  FUNDS.reduce((sum, fund) => sum + allocation[fund.key], 0);

/** "Shares ₦4,000, Social ₦1,000" for screen readers. */
export const fundsInWords = (allocation: ContributionAllocation) =>
  FUNDS.map((fund) => `${fund.label} ${formatMoney(allocation[fund.key])}`).join(", ");

/** How an amount is shared between the four funds. */
export const FundSplit: React.FC<{ allocation: ContributionAllocation }> = ({ allocation }) => (
  <AllocationBar
    parts={FUNDS.map((fund) => ({
      label: fund.label,
      color: fund.color,
      amount: allocation[fund.key],
    }))}
  />
);
