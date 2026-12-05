// Dominion Cooperative Prospectus — member information and operating
// framework. Shown during first-run onboarding right after the guidelines,
// and available any time from Profile → More Options.

export type ProspectusBlock =
  | { type: "paragraph"; text: string }
  | { type: "bullets"; heading?: string; items: string[] }
  /** Term + explanation pairs, e.g. core values or governance bodies. */
  | { type: "definitions"; items: { term: string; text: string }[] }
  | { type: "table"; columns: string[]; rows: string[][] };

export interface ProspectusSection {
  id: string;
  title: string;
  blocks: ProspectusBlock[];
}

export const PROSPECTUS_TITLE = "Dominion Cooperative Prospectus";
export const PROSPECTUS_TAGLINE =
  "Building Wealth • Encouraging Discipline • Growing Together";
export const PROSPECTUS_MOTTO =
  "Together we save. Together we grow. Together we build.";

export const PROSPECTUS_OVERVIEW: { label: string; value: string }[] = [
  { label: "Established", value: "2014" },
  {
    label: "Cooperative Model",
    value: "Member-based savings, share capital & collective financial growth",
  },
  {
    label: "Prospectus Status",
    value: "Member Information & Operating Framework",
  },
];

export const PROSPECTUS_SECTIONS: ProspectusSection[] = [
  {
    id: "1",
    title: "About Dominion Cooperative",
    blocks: [
      {
        type: "paragraph",
        text: "Dominion Cooperative is a member-focused cooperative established in 2014 by a visioneer (Elder Mrs Imeyovwi Yellow Efekodo) after a business seminar at Living Faith Church, Warri, Delta State, to encourage consistent saving, responsible financial habits, collective ownership and long-term wealth creation. The Cooperative provides a structured platform through which members contribute regularly, build share capital, maintain savings and participate in the benefits of collective financial growth.",
      },
      {
        type: "paragraph",
        text: "This prospectus sets out the proposed membership, contribution, savings, deposit, governance and financial participation framework of Dominion Cooperative. It is intended to guide members and prospective members and should be read together with the Cooperative’s approved constitution, bye-laws and applicable cooperative legislation. Loan facilities and exit/settlement procedures are also subject to the Cooperative’s approved lending and withdrawal policies.",
      },
    ],
  },
  {
    id: "2",
    title: "Vision",
    blocks: [
      {
        type: "paragraph",
        text: "To build a financially disciplined and prosperous cooperative community where members grow together through purposeful savings, responsible investment and collective economic empowerment.",
      },
    ],
  },
  {
    id: "3",
    title: "Mission",
    blocks: [
      {
        type: "paragraph",
        text: "To provide a transparent, disciplined and sustainable cooperative platform that enables members to save consistently, build ownership through share capital, access appropriate cooperative benefits and pursue long-term financial growth.",
      },
    ],
  },
  {
    id: "4",
    title: "Core Values",
    blocks: [
      {
        type: "definitions",
        items: [
          {
            term: "Integrity",
            text: "We promote honesty, accountability and responsible stewardship of members’ funds.",
          },
          {
            term: "Transparency",
            text: "Members should have access to clear information about contributions, records and cooperative performance.",
          },
          {
            term: "Discipline",
            text: "We encourage consistent contributions and responsible financial decisions.",
          },
          {
            term: "Unity",
            text: "We recognise that collective participation strengthens the Cooperative.",
          },
          {
            term: "Sustainability",
            text: "We prioritise prudent management and long-term growth over short-term gains.",
          },
          {
            term: "Member Welfare",
            text: "The interests, dignity and financial wellbeing of members remain central to the Cooperative.",
          },
        ],
      },
    ],
  },
  {
    id: "5",
    title: "Membership",
    blocks: [
      {
        type: "bullets",
        items: [
          "Membership shall be open to persons who meet the Cooperative’s membership requirements, complete the prescribed registration process and agree to abide by its constitution, bye-laws, policies and approved financial terms.",
          "Each member shall maintain accurate personal and payment records with the Cooperative.",
          "Members are expected to make contributions according to the approved contribution plan.",
          "Membership rights, voting rights, withdrawals and benefits shall be governed by the Cooperative’s constitution and bye-laws.",
          "The Cooperative may require identification, membership forms and other documentation necessary for proper administration and compliance.",
        ],
      },
    ],
  },
  {
    id: "6",
    title: "Shares and Member Funds",
    blocks: [
      {
        type: "paragraph",
        text: "Dominion Cooperative separates members’ monthly contributions into Share Capital and Savings. This structure is designed to distinguish the member’s ownership interest from the portion retained as savings.",
      },
      {
        type: "definitions",
        items: [
          {
            term: "Share Capital — 40%",
            text: "Builds the member’s ownership/equity position in the Cooperative, subject to the constitution and applicable rules.",
          },
          {
            term: "Savings — 60%",
            text: "Accumulates the member’s personal savings balance and supports the member’s long-term financial goals.",
          },
          {
            term: "Monthly Social Contribution — ₦1,000",
            text: "Supports approved social/welfare activities of the Cooperative, subject to the applicable policy.",
          },
        ],
      },
    ],
  },
  {
    id: "7",
    title: "Monthly Contribution Plan",
    blocks: [
      {
        type: "paragraph",
        text: "Members may subscribe to a monthly contribution amount within the approved range of ₦5,000 to ₦50,000. The selected monthly subscription should be maintained consistently unless formally changed in accordance with the Cooperative’s procedures.",
      },
      {
        type: "table",
        columns: ["Monthly Subscription", "Share Capital (40%)", "Savings (60%)"],
        rows: [
          ["₦5,000", "₦2,000", "₦3,000"],
          ["₦10,000", "₦4,000", "₦6,000"],
          ["₦20,000", "₦8,000", "₦12,000"],
          ["₦30,000", "₦12,000", "₦18,000"],
          ["₦40,000", "₦16,000", "₦24,000"],
          ["₦50,000", "₦20,000", "₦30,000"],
        ],
      },
      {
        type: "paragraph",
        text: "Any additional monthly subscription above the ₦50,000 benchmark shall be transferred to the member’s Deposit Account, subject to the applicable deposit terms.",
      },
    ],
  },
  {
    id: "8",
    title: "Deposit Account",
    blocks: [
      {
        type: "paragraph",
        text: "The Deposit Account is designed for members who wish to accumulate additional funds beyond their regular monthly subscription. Deposits are subject to the following terms and conditions:",
      },
      {
        type: "bullets",
        items: [
          "Deposit cycles shall commence in January or July, subject to the member’s application and the Cooperative’s approved schedule.",
          "Members wishing to participate in a deposit cycle shall apply at the appropriate commencement period.",
          "Any monthly contribution above the ₦50,000 benchmark shall be transferred to the member’s Deposit Account.",
          "Funds held in the Deposit Account may be withdrawn by giving one month’s notice, or by paying an amount in lieu of the required notice where permitted by the Cooperative.",
          "Funds withdrawn before the completion of the applicable annual cycle shall not qualify for interest/dividend for that annual period.",
          "Interest/dividend on eligible Deposit Account funds shall be considered and credited only on an annual basis, subject to the Cooperative’s financial performance, approved rate and applicable rules.",
          "The Cooperative reserves the right to establish minimum deposit periods, processing requirements and other reasonable controls necessary to protect the fund and all members.",
        ],
      },
    ],
  },
  {
    id: "9",
    title: "Interest / Dividend Policy",
    blocks: [
      {
        type: "paragraph",
        text: "The Cooperative’s financial returns to members shall be determined in accordance with its approved accounts, financial performance, reserves, applicable law and decisions of the appropriate governing body. Any stated interest or dividend should therefore be understood as subject to approval and should not be treated as a guaranteed return.",
      },
      {
        type: "bullets",
        items: [
          "Eligible funds shall earn interest/dividend, where applicable, only on the approved annual cycle.",
          "Early withdrawal may result in the member forfeiting the interest/dividend attributable to that annual period.",
          "The final rate and method of calculation shall be communicated to members through the Cooperative’s approved reporting process.",
        ],
      },
    ],
  },
  {
    id: "9A",
    title: "Loans & Credit Facilities",
    blocks: [
      {
        type: "paragraph",
        text: "Dominion Cooperative may provide loans to eligible members to support approved personal, family, business or other productive financial needs, subject to available funds, the Cooperative’s lending policy and approval procedures.",
      },
      {
        type: "definitions",
        items: [
          {
            term: "Member loan eligibility",
            text: "A member may be eligible to borrow up to three (3) times the combined value of the member’s accumulated Savings and Deposit balances, subject to the Cooperative’s assessment, approval and available liquidity.",
          },
          {
            term: "Interest rate for members",
            text: "Loans granted to eligible members shall attract interest at the rate of 10% per annum.",
          },
          {
            term: "Loan tenure and annual review",
            text: "Loans shall be administered on an annual loan cycle in accordance with the Cooperative’s approved loan terms.",
          },
          {
            term: "Unpaid balance at the end of a loan year",
            text: "Where a borrower does not fully repay the loan before the end of the applicable loan year, the outstanding balance may be re-loaned to the borrower for the next loan year at the rate of 15% annual interest rate, subject to the Cooperative’s approval and lending conditions.",
          },
          {
            term: "Non-member loans",
            text: "Where the Cooperative approves a loan to a non-member, such loan shall attract interest at 25% per annum with collateral of landed property in the prospective area, and shall be subject to separate eligibility, security, documentation and repayment conditions.",
          },
          {
            term: "Loan approval",
            text: "Loan approval is not automatic. The Cooperative may consider the member’s contribution history, savings/deposit position, repayment capacity, existing obligations, available funds, guarantor/security requirements and other applicable criteria.",
          },
          {
            term: "Repayment",
            text: "Borrowers shall comply with the agreed repayment schedule. Failure to meet repayment obligations may affect future borrowing eligibility and may trigger recovery measures permitted under the Cooperative’s governing documents.",
          },
        ],
      },
    ],
  },
  {
    id: "10",
    title: "Withdrawals",
    blocks: [
      {
        type: "paragraph",
        text: "Withdrawal procedures shall be designed to protect both individual members and the liquidity of the Cooperative. Members must comply with the applicable notice periods, documentation and processing requirements.",
      },
      {
        type: "bullets",
        items: [
          "One-month notice applies to withdrawals from qualifying Deposit Account funds, unless otherwise approved under the Deposit Terms.",
          "The Cooperative may require a written withdrawal request and verification of the member’s account.",
          "Any outstanding obligations to the Cooperative may be considered before a withdrawal is processed.",
          "Withdrawal rights relating to Share Capital shall be governed separately by the constitution, bye-laws and applicable cooperative law.",
        ],
      },
    ],
  },
  {
    id: "11",
    title: "Governance & Management",
    blocks: [
      {
        type: "paragraph",
        text: "Dominion Cooperative shall be administered through a clear governance structure that promotes accountability, member participation and prudent financial management.",
      },
      {
        type: "definitions",
        items: [
          {
            term: "General Meeting / General Assembly",
            text: "The highest member decision-making body, subject to the Cooperative’s constitution.",
          },
          {
            term: "Board / Management Committee",
            text: "Provides strategic oversight and ensures that approved policies are implemented.",
          },
          {
            term: "Treasurer / Finance Function",
            text: "Maintains financial controls, records and reporting.",
          },
          {
            term: "Secretary / Administration",
            text: "Maintains minutes, membership records and official correspondence.",
          },
          {
            term: "Auditor / Independent Review",
            text: "Reviews financial records and supports transparency and accountability in accordance with applicable requirements.",
          },
        ],
      },
    ],
  },
  {
    id: "12",
    title: "Financial Management & Accountability",
    blocks: [
      {
        type: "bullets",
        items: [
          "Member funds shall be maintained through approved financial channels and properly recorded.",
          "The Cooperative shall maintain appropriate books of account and supporting documentation.",
          "Periodic financial reports shall be prepared for members as required by the constitution and applicable rules.",
          "Cooperative funds shall be used only for approved purposes and in accordance with authorised procedures.",
          "Appropriate controls shall be maintained over collections, payments, approvals and reconciliations.",
        ],
      },
    ],
  },
  {
    id: "13",
    title: "Annual Reporting",
    blocks: [
      {
        type: "paragraph",
        text: "At the end of each financial year, the Cooperative should present an annual financial report showing, as applicable, member contributions, share capital, savings, deposits, income, expenses, reserves, investments and proposed distribution of any approved surplus.",
      },
    ],
  },
  {
    id: "14",
    title: "Member Rights & Responsibilities",
    blocks: [
      {
        type: "bullets",
        heading: "Member Rights",
        items: [
          "Receive clear information about the Cooperative and personal account records.",
          "Participate in approved member meetings and governance processes.",
          "Receive eligible benefits and distributions approved under the rules.",
          "Submit questions, suggestions and complaints through approved channels.",
        ],
      },
      {
        type: "bullets",
        heading: "Member Responsibilities",
        items: [
          "Make agreed contributions on time.",
          "Provide accurate information and keep membership details updated.",
          "Comply with the constitution, bye-laws and financial terms.",
          "Protect the integrity and reputation of the Cooperative.",
        ],
      },
    ],
  },
  {
    id: "15",
    title: "Risk & Important Member Notice",
    blocks: [
      {
        type: "paragraph",
        text: "Participation in a cooperative involves financial and operational risks. Returns are dependent on the Cooperative’s performance and approved distribution arrangements. Members should not commit funds they may need for immediate living expenses. No interest or dividend should be regarded as guaranteed unless expressly provided for under applicable law and the Cooperative’s approved governing documents.",
      },
      {
        type: "paragraph",
        text: "This prospectus is an administrative and member-information document and is not a substitute for the Cooperative’s registered constitution, bye-laws, audited accounts, resolutions or applicable cooperative legislation. Where there is a conflict, the governing legal and constitutional documents shall prevail.",
      },
    ],
  },
  {
    id: "16",
    title: "Membership Commitment",
    blocks: [
      {
        type: "paragraph",
        text: "By joining Dominion Cooperative, a member acknowledges the importance of regular saving, collective responsibility, financial discipline and transparent participation. Members are encouraged to view their contributions not merely as payments, but as part of a long-term strategy for financial stability and collective growth.",
      },
    ],
  },
  {
    id: "16A",
    title: "Exiting the Cooperative",
    blocks: [
      {
        type: "bullets",
        items: [
          "A member who chooses to exit Dominion Cooperative shall complete the prescribed withdrawal/exit process and settle any outstanding obligations owed to the Cooperative before final settlement of the member’s account.",
          "Upon approved exit, the member shall be entitled to the total funds standing to the member’s credit in Share Capital, Savings and Deposit accounts for the period of membership, subject to the Cooperative’s constitution, bye-laws and applicable financial procedures.",
          "Monthly Social Contributions and approved Service Charges shall be excluded from the amount payable to the exiting member, as these are not treated as refundable member balances.",
          "Any outstanding loan, interest, charges or other financial obligation owed by the member to the Cooperative may be deducted or otherwise settled before the member’s final balance is released.",
          "Final settlement shall be subject to the Cooperative’s verification of the member’s records and completion of all required exit documentation.",
          "Any dividend or interest entitlement shall be treated in accordance with the applicable annual cycle and the Cooperative’s approved policies.",
        ],
      },
    ],
  },
  {
    id: "17",
    title: "Contact & Administration",
    blocks: [
      {
        type: "definitions",
        items: [
          {
            term: "Telephone / WhatsApp",
            text: "07049121668 or 08064038566",
          },
          { term: "Email", text: "domicorp14@gmail.com" },
          {
            term: "Office / Meeting Venue",
            text: "No. 75 Jack Novo Plaza, Water Resources, Effurun Sapele Road, Effurun, Delta State, Nigeria.",
          },
        ],
      },
    ],
  },
];
