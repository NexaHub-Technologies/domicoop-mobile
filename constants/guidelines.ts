export interface Guideline {
  /** Section-scoped code shown to members, e.g. "4.1". Stable across edits. */
  id: string;
  title: string;
  text: string;
}

export interface GuidelineSection {
  id: number;
  title: string;
  data: Guideline[];
}

export const GUIDELINES_OFFICE_ADDRESS =
  "No. 75 Jack Novo Plaza, Water Resources, Effurun Sapele Road, Effurun.";

export const GUIDELINE_SECTIONS: GuidelineSection[] = [
  {
    id: 1,
    title: "Membership & Registration",
    data: [
      {
        id: "1.1",
        title: "Registration Fee",
        text: "₦20,000 is compulsory for all new intakes. It is non-refundable.",
      },
      {
        id: "1.2",
        title: "Cooperative Wrapper",
        text: "Our Cooperative Wrapper costs ₦6,000. It is paid together with your registration fees.",
      },
      {
        id: "1.3",
        title: "Submit Your Form",
        text: "After filling your form, submit it back to the office or scan and email soft copies to the designated email.",
      },
    ],
  },
  {
    id: 2,
    title: "Payment Rules",
    data: [
      {
        id: "2.1",
        title: "No USSD / POS Payment",
        text: "We do not accept payment through USSD or POS.",
      },
      {
        id: "2.2",
        title: "No Third-Party Payment",
        text: "Do not pay with another person's account.",
      },
      {
        id: "2.3",
        title: "Use Your Registered Name",
        text: "Your payment must carry the exact name you used in your registration.",
      },
      {
        id: "2.4",
        title: "Socials Fee",
        text: "Compulsory payment of ₦1,000 together with your subscription. This is for Socials / End of Year Souvenir.",
      },
      {
        id: "2.5",
        title: "Least Payment",
        text: "The least payment is ₦5,000.",
      },
      {
        id: "2.6",
        title: "Payments Above ₦50,000",
        text: "Any payment above ₦50,000 will be posted to your Deposit column.",
      },
      {
        id: "2.7",
        title: "No Random Payments",
        text: "No random payments like ₦12,000, ₦18,000, ₦22,000. Please pay in approved amounts.",
      },
      {
        id: "2.8",
        title: "Wrong Payment Resolution",
        text: "To resolve issues with your account for paying wrongly (POS, Third-Party Account), you will pay a fee of ₦5,000.",
      },
    ],
  },
  {
    id: 3,
    title: "Contributions & Subscriptions",
    data: [
      {
        id: "3.1",
        title: "Increasing Your Contribution",
        text: "If you want to increase your contribution, write to the Cooperative informing them of your increase via the Chairperson.",
      },
      {
        id: "3.2",
        title: "Missing Dues",
        text: "As a member, if you fail to pay your dues for at least 3 months, you are automatically on your way to withdrawal at the end of the year.",
      },
      {
        id: "3.3",
        title: "No Subscription For 3 Months",
        text: "If you don't subscribe for 3 months, your money will be returned to you at the end of the year, except if you wrote for withdrawal in the middle of the year.",
      },
    ],
  },
  {
    id: 4,
    title: "Loans & Guarantors",
    data: [
      {
        id: "4.1",
        title: "Loan Qualification",
        text: "Consistent payment for 6 months qualifies you for a loan of 3 times what you have, with an interest of 10%, to pay back within a year.",
      },
      {
        id: "4.2",
        title: "Guarantor While On Loan",
        text: "Once you are on loan and you are refunding as at when due, you are entitled to sign for 1 person as a guarantor.",
      },
      {
        id: "4.3",
        title: "Guarantor Without Loan",
        text: "If you are not intending to collect a loan, you can sign for 2 persons.",
      },
      {
        id: "4.4",
        title: "Guarantor Liability - Default",
        text: "If you guarantee someone and the person defaults, your money will be held until that person pays.",
      },
      {
        id: "4.5",
        title: "Guarantor Liability - Late Refund",
        text: "If you guarantee someone and the person is not refunding as at when due, at the end of the year your dividend will be on hold. And by the end of the first quarter of the year, the Cooperative will draw from your assets.",
      },
      {
        id: "4.6",
        title: "Choose Wisely",
        text: "Guarantee for someone you are sure of.",
      },
      {
        id: "4.7",
        title: "Guarantor Must Be A Member",
        text: "Your guarantor must be in the Cooperative.",
      },
      {
        id: "4.8",
        title: "Maximum Loan",
        text: "The maximum loan given to members in the Cooperative is ₦10,000,000, even if you qualify for more than this amount.",
      },
      {
        id: "4.9",
        title: "Loan Form Fee (From 2027)",
        text: "As from 2027, loan form is ₦2,000.",
      },
      {
        id: "4.10",
        title: "Reloan Interest (From 2027)",
        text: "As from 2027, reloan increases to 15%.",
      },
    ],
  },
  {
    id: 5,
    title: "Foodstuff & Share Capital",
    data: [
      {
        id: "5.1",
        title: "Foodstuff Balance",
        text: "Please note, if you fail to pay your foodstuff balance at the 4th month, the money will be deducted from your share capital.",
      },
      {
        id: "5.2",
        title: "Share Capital Determines Purchase",
        text: "Your share capital will determine your foodstuff buying.",
      },
    ],
  },
  {
    id: 6,
    title: "Savings, Deposit & Withdrawal",
    data: [
      {
        id: "6.1",
        title: "How To Exit",
        text: "If you want to exit the Cooperative, you give a notice of 6 months with a written note.",
      },
      {
        id: "6.2",
        title: "Collecting From Savings",
        text: "If you are collecting from your savings, it is 70% with one month notice.",
      },
      {
        id: "6.3",
        title: "Collecting From Deposit",
        text: "If you are collecting from your deposit, you write to the Cooperative with one month notice.",
      },
    ],
  },
  {
    id: 7,
    title: "Meetings, Office & Conduct",
    data: [
      {
        id: "7.1",
        title: "Meetings",
        text: "Our meetings are held quarterly (every 3 months).",
      },
      {
        id: "7.2",
        title: "WhatsApp Group",
        text: "Our WhatsApp group is for only Cooperative matters. Anything aside from Cooperative matters, note you will be deleted.",
      },
      {
        id: "7.3",
        title: "Office Visits",
        text: "For any issues like loan, cloth, purchasing of items, etc., you go to the office.",
      },
      {
        id: "7.4",
        title: "Lateness Fee",
        text: "There is a fee for attending meetings late - ₦500.",
      },
      {
        id: "7.5",
        title: "Late Subscription Fee (From 2027)",
        text: "As from 2027, a fee of ₦2,000 is attached to late payment of subscription.",
      },
    ],
  },
  {
    id: 8,
    title: "Dividends & Year-End",
    data: [
      {
        id: "8.1",
        title: "Year-End Dividend",
        text: "At the end of the year, your dividend for the year will be given.",
      },
    ],
  },
];

export const GUIDELINES: Guideline[] = GUIDELINE_SECTIONS.flatMap(
  (section) => section.data,
);

// Curated subset shown on the condensed, every-login acknowledgment gate:
// registration fee, exit notice, loan/interest terms, guarantor default
// consequences, and the late subscription fee — the rules members most need
// a standing reminder of. The full list remains one tap away.
const GUIDELINE_HIGHLIGHT_IDS = ["1.1", "4.1", "4.4", "6.1", "7.5"];

export const GUIDELINE_HIGHLIGHTS: Guideline[] = GUIDELINE_HIGHLIGHT_IDS.map(
  (id) => GUIDELINES.find((guideline) => guideline.id === id),
).filter((guideline): guideline is Guideline => guideline !== undefined);
