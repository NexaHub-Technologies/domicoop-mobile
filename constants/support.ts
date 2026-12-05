import type { IconName } from "@/components/common/Icon";
import type { Tone } from "@/components/common/IconTile";
import { MIN_CONTRIBUTION_AMOUNT } from "@/constants/contributions";
import { formatMoney } from "@/lib/utils/format";

export interface FAQ {
  id: string;
  icon: IconName;
  tone: Tone;
  question: string;
  answer: string;
}

// Keep these in step with the guidelines and with what the app does.
export const faqData: FAQ[] = [
  {
    id: "apply",
    icon: "credit-card",
    tone: "terracotta",
    question: "How do I apply for a loan?",
    answer:
      "Open the Loans tab and tap Apply for a loan. You’ll choose an amount, add three guarantors and sign your bond on the phone.",
  },
  {
    id: "member",
    icon: "user",
    tone: "primary",
    question: "Who can become a member?",
    answer:
      "Anyone who registers while registration is open, signs the form and pays the registration fee. An officer then approves the membership.",
  },
  {
    id: "due",
    icon: "calendar",
    tone: "ochre",
    question: "When are payments due?",
    answer:
      "Pay your contribution every month. If you have a loan, each payment date is in its repayment schedule on the Loans tab.",
  },
  {
    id: "early",
    icon: "rotate-ccw",
    tone: "kola",
    question: "Can I repay a loan early?",
    answer:
      "Yes. Open your loan, tap Make a payment and choose Full payment to clear the whole balance.",
  },
  {
    id: "amount",
    icon: "plus",
    tone: "primary",
    question: "How much must I contribute?",
    answer: `The least payment is ${formatMoney(MIN_CONTRIBUTION_AMOUNT)} a month. Before you pay, the app shows how the amount is shared between your funds.`,
  },
  {
    id: "details",
    icon: "pencil",
    tone: "neutral",
    question: "How do I update my details?",
    answer:
      "Open Profile and tap Edit account details. If you change your bank, we ask for your password.",
  },
];
