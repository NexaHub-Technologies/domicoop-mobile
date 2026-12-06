// Loan product configuration and helpers (extracted from the retired data/mockData.ts).

import type { Loan, LoanType, LoanTypeConfig } from "@/lib/types/loans";

// Shown until GET /loans/terms answers, and when it can't be reached. The
// server's terms are the real ones: it checks every application and sets the
// rate when the loan is approved.
export const loanConfig = {
  minAmount: 50000, // ₦50,000
  maxAmount: 10000000, // ₦10,000,000
  defaultInterestRate: 10, // 10% of the amount borrowed, once
  // One month of grace leaves a 1-month loan with no payments.
  minTerm: 2,
  maxTerm: 12,
  // Months after disbursement before the first installment falls due. The bond
  // says the principal is repaid "within ELEVAN Month in equal installments"
  // and Part A has eleven month/amount rows — on a twelve-month term. So a
  // 12-month loan is 1 month of grace plus 11 payments, not 12 payments.
  // Mirrors GRACE_MONTHS in domicoop-server src/services/loanSchedule.ts.
  graceMonths: 1,
};

/** How many payments a term actually produces, after the grace month. */
export const installmentCount = (term: number): number =>
  Math.max(term - loanConfig.graceMonths, 0);

// The 5 loan types the API accepts.
export const loanTypes: LoanTypeConfig[] = [
  { id: "business", label: "Business", icon: "store", tone: "primary" },
  { id: "education", label: "Education", icon: "graduation-cap", tone: "neutral" },
  { id: "emergency", label: "Emergency", icon: "triangle-alert", tone: "terracotta" },
  { id: "housing", label: "Housing", icon: "house", tone: "kola" },
  { id: "personal", label: "Personal", icon: "user", tone: "ochre" },
];

export const getLoanTypeConfig = (type: LoanType): LoanTypeConfig => {
  return loanTypes.find((t) => t.id === type) || loanTypes[0];
};

// Loan calculation helper — the co-op charges a flat rate on the principal
// (e.g. 10% of ₦500,000 = ₦50,000), so interest is not amortised over the term.
export const calculateLoan = (amount: number, term: number, rate: number) => {
  // Whole naira, as on the server: the last kobo of a loan can't be paid by card.
  const totalRepayment = Math.round(amount * (1 + rate / 100));
  const totalInterest = totalRepayment - amount;

  // Divided by the number of INSTALLMENTS, not the term: the grace month
  // carries no payment. Dividing by the term understated every installment and
  // disagreed with what the server would later schedule.
  const payments = installmentCount(term);
  const monthlyPayment = payments > 0 ? totalRepayment / payments : 0;

  return {
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalRepayment: Math.round(totalRepayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    installments: payments,
    graceMonths: loanConfig.graceMonths,
  };
};

/**
 * The dated rows the borrower signs on Part A item 8, previewed before
 * submission. The server rebuilds this authoritatively at approval — this is a
 * preview, so it deliberately mirrors buildSchedule() including the final
 * installment absorbing the rounding remainder.
 */
export const buildSchedulePreview = (
  amount: number,
  term: number,
  rate: number,
  startDate: Date = new Date(),
) => {
  const { totalRepayment, installments } = calculateLoan(amount, term, rate);
  if (installments < 1) return [];

  const even = Math.floor((totalRepayment / installments) * 100) / 100;
  const rows: { installment_no: number; due_on: Date; amount: number }[] = [];
  let allocated = 0;

  for (let i = 1; i <= installments; i++) {
    const isLast = i === installments;
    const value = isLast
      ? Math.round((totalRepayment - allocated) * 100) / 100
      : even;
    allocated = Math.round((allocated + value) * 100) / 100;

    const due = new Date(startDate);
    due.setMonth(due.getMonth() + loanConfig.graceMonths + i - 1);
    rows.push({ installment_no: i, due_on: due, amount: value });
  }
  return rows;
};


/**
 * What a loan costs in total and how much of it is paid. A loan's balance starts
 * at the amount plus its interest, so progress is measured against that, not
 * against the amount borrowed.
 */
export const getRepayment = (loan: Pick<Loan, "totalAmount" | "termMonths" | "interestRate" | "remainingBalance">) => {
  const { totalRepayment } = calculateLoan(loan.totalAmount, loan.termMonths, loan.interestRate);
  const paid = Math.max(0, totalRepayment - loan.remainingBalance);
  return { total: totalRepayment, paid, progress: totalRepayment > 0 ? paid / totalRepayment : 0 };
};
