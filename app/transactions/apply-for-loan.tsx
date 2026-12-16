import React, { useState, useMemo, useCallback } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { spacing } from "@/constants/theme";
import {
  AmountInput,
  Avatar,
  Badge,
  Card,
  DetailRows,
  FormFields,
  Icon,
  InfoModal,
  Notice,
  PurposeSelector,
  SectionHeader,
  SuccessModal,
  TermSlider,
  Text,
  WizardScreen,
  field,
  validateFields,
  type FieldSpec,
  type Tone,
} from "@/components/ui";
import { LoanPlanCard, ScheduleCard } from "@/components/features/loans";
import {
  loanConfig,
  calculateLoan,
  buildSchedulePreview,
  getLoanTypeConfig,
} from "@/constants/loans";
import { useProfile } from "@/hooks/useProfile";
import { loansApi, LoanApplicationRejection, type LoanGuarantorInput } from "@/lib/api/loans.api";
import type { LoanType, InsufficientContributionsError } from "@/lib/types/loans";
import { parseNairaInput, toApiAmount } from "@/lib/utils/currency";
import { formatMoney } from "@/lib/utils/format";

type Step = 1 | 2 | 3 | 4 | 5;
const TOTAL_STEPS = 5;
const MIN_PURPOSE_LENGTH = 10;

const STEPS: Record<Step, { title: string; subtitle: string }> = {
  1: {
    title: "How much, and what for?",
    subtitle: "The Credit Committee reviews each request against your savings and standing.",
  },
  2: {
    title: "Your details",
    subtitle: "Check the address and bank account that go on your loan bond.",
  },
  3: {
    title: "Terms & repayment",
    subtitle: "Choose how long you need, then check your monthly plan.",
  },
  4: {
    title: "Your three guarantors",
    subtitle: "Each guarantor gives their details and signs on this phone.",
  },
  5: { title: "Review & sign bond", subtitle: "Check everything, then sign your borrower bond." },
};

type Applicant = { address: string; phone: string; bank_name: string; bank_account: string };
const af = field<Applicant>;
const gf = field<LoanGuarantorInput>;

const PURPOSE_FIELDS = [
  field<{ purpose: string }>(
    "purpose",
    "Specific purpose",
    "Briefly describe what this loan will be used for…",
    {
      kind: "multiline",
      helper: "Clear details help the Credit Committee decide.",
      rules: {
        trim: true,
        minLen: [
          MIN_PURPOSE_LENGTH,
          `Please describe your purpose (at least ${MIN_PURPOSE_LENGTH} characters)`,
        ],
      },
    },
  ),
];

const APPLICANT_CONTACT_FIELDS: FieldSpec<Applicant>[] = [
  af("address", "Business or home address", "Your address", {
    kind: "multiline",
    testID: "loan-address",
    rules: { trim: true, minLen: [5, "Your address is required"] },
  }),
  af("phone", "Phone number", "+234 123 456 7890", {
    kind: "phone",
    testID: "loan-phone",
    rules: { trim: true, minLen: [7, "A phone number is required"] },
  }),
];

const APPLICANT_BANK_FIELDS: FieldSpec<Applicant>[] = [
  af("bank_name", "Bank", "e.g. First Bank of Nigeria", {
    testID: "loan-bank-name",
    editable: false,
    rules: { trim: true, minLen: [2, "Add your bank on your profile first"] },
  }),
  af("bank_account", "Account number", "1234567890", {
    kind: "numeric",
    testID: "loan-bank-account",
    editable: false,
    rules: { trim: true, minLen: [10, "Add your account number on your profile first"] },
  }),
];

const APPLICANT_FIELDS = [...APPLICANT_CONTACT_FIELDS, ...APPLICANT_BANK_FIELDS];

const GUARANTOR_SPECS: FieldSpec<LoanGuarantorInput>[][] = [1, 2, 3].map((n) => [
  gf("full_name", "Full name", "Their full name", { kind: "words", testID: `guarantor-${n}-name` }),
  gf("bank_name", "Name of bank", "e.g. Zenith Bank", {
    kind: "words",
    testID: `guarantor-${n}-bank`,
  }),
  gf("bank_account", "Account number", "1234567890", {
    kind: "numeric",
    testID: `guarantor-${n}-account`,
  }),
  gf("phone", "Phone number", "+234 123 456 7890", {
    kind: "phone",
    testID: `guarantor-${n}-phone`,
  }),
  gf("signature", `Guarantor ${n} signature`, undefined, {
    kind: "signature",
    helper: `Guarantor ${n} signs in the box to agree to this bond.`,
    testID: `guarantor-${n}-signature`,
  }),
]);

const BORROWER_SIG_FIELDS = [
  field<{ borrower_signature: string }>("borrower_signature", "Your signature", undefined, {
    kind: "signature",
    testID: "borrower-signature",
    rules: { required: "Please sign to submit your application" },
  }),
];

const emptyGuarantor = (): LoanGuarantorInput => ({
  full_name: "",
  bank_name: "",
  bank_account: "",
  phone: "",
  signature: "",
});

export default function ApplyForLoanScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: profile } = useProfile();
  const { data: serverTerms } = useQuery({ queryKey: ["loan-terms"], queryFn: loansApi.getTerms });

  const interestRate = serverTerms?.interest_rate ?? loanConfig.defaultInterestRate;
  const minAmount = serverTerms?.min_amount ?? loanConfig.minAmount;
  const maxAmount = serverTerms?.max_amount ?? loanConfig.maxAmount;
  const minTerm = serverTerms?.min_tenure_months ?? loanConfig.minTerm;
  const maxTerm = serverTerms?.max_tenure_months ?? loanConfig.maxTerm;

  const [step, setStep] = useState<Step>(1);
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<LoanType | null>(null);
  const [purpose, setPurpose] = useState("");
  const [applicantEdits, setApplicantEdits] = useState<{ address?: string; phone?: string }>({});
  const [term, setTerm] = useState(loanConfig.maxTerm);
  const [guarantors, setGuarantors] = useState<LoanGuarantorInput[]>(() => [
    emptyGuarantor(),
    emptyGuarantor(),
    emptyGuarantor(),
  ]);
  const [borrowerSignature, setBorrowerSignature] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [alertModal, setAlertModal] = useState<{
    tone: Tone;
    title: string;
    message: string;
  } | null>(null);

  const applicant = useMemo<Applicant>(
    () => ({
      address: applicantEdits.address ?? profile?.address ?? "",
      phone: applicantEdits.phone ?? profile?.phone ?? "",
      bank_name: profile?.bank_name ?? "",
      bank_account: profile?.bank_account ?? "",
    }),
    [applicantEdits, profile],
  );

  const principal = parseNairaInput(amount) || 0;
  const loanDetails = useMemo(
    () => calculateLoan(principal, term, interestRate),
    [principal, term, interestRate],
  );
  const schedule = useMemo(
    () => (principal > 0 ? buildSchedulePreview(principal, term, interestRate) : []),
    [principal, term, interestRate],
  );

  const updateApplicant = useCallback((key: keyof Applicant, value: string) => {
    if (key === "address" || key === "phone") setApplicantEdits((p) => ({ ...p, [key]: value }));
  }, []);

  const setGuarantor = useCallback((index: number, patch: Partial<LoanGuarantorInput>) => {
    setGuarantors((prev) => prev.map((g, i) => (i === index ? { ...g, ...patch } : g)));
    setErrors((e) => ({ ...e, [`guarantor_${index}`]: undefined }));
  }, []);

  const validateStep = useCallback(
    (target: Step): boolean => {
      let next: Record<string, string | undefined> = {};
      if (target === 1) {
        next = validateFields(PURPOSE_FIELDS, { purpose });
        if (!amount || principal < minAmount)
          next.amount = `Minimum loan amount is ₦${minAmount.toLocaleString()}`;
        else if (principal > maxAmount)
          next.amount = `Maximum loan amount is ₦${maxAmount.toLocaleString()}`;
        if (!type) next.type = "Please select a loan type";
      } else if (target === 2) {
        next = validateFields(APPLICANT_FIELDS, applicant);
      } else if (target === 3 && loanDetails.installments < 1) {
        next.term = `A ${term}-month term is all grace and leaves no installments`;
      } else if (target === 4) {
        guarantors.forEach((g, i) => {
          if (
            g.full_name.trim().length < 2 ||
            g.bank_name.trim().length < 2 ||
            g.bank_account.trim().length < 10 ||
            g.phone.trim().length < 7
          ) {
            next[`guarantor_${i}`] = "All fields are required for this guarantor";
          } else if (!g.signature) {
            next[`guarantor_${i}`] = "This guarantor still needs to sign";
          }
        });
      } else if (target === 5) {
        next = validateFields(BORROWER_SIG_FIELDS, { borrower_signature: borrowerSignature });
      }
      setErrors(next);
      return Object.keys(next).length === 0;
    },
    [
      amount,
      principal,
      minAmount,
      maxAmount,
      type,
      purpose,
      applicant,
      loanDetails.installments,
      term,
      guarantors,
      borrowerSignature,
    ],
  );

  const handleNext = () => {
    if (validateStep(step) && step < TOTAL_STEPS) setStep((step + 1) as Step);
  };

  const handleBack = () => {
    if (step > 1) {
      setErrors({});
      setStep((step - 1) as Step);
    } else router.back();
  };

  const handleSubmit = async () => {
    if (!validateStep(5) || !type) return;
    setIsSubmitting(true);
    try {
      await loansApi.apply({
        amount: toApiAmount(parseNairaInput(amount), minAmount),
        purpose: purpose.trim(),
        type,
        tenure_months: term,
        applicant_address: applicant.address.trim(),
        applicant_bank_name: applicant.bank_name.trim(),
        applicant_bank_account: applicant.bank_account.trim(),
        applicant_phone: applicant.phone.trim(),
        borrower_signature: borrowerSignature,
        guarantors: guarantors.map((g) => ({
          full_name: g.full_name.trim(),
          bank_name: g.bank_name.trim(),
          bank_account: g.bank_account.trim(),
          phone: g.phone.trim(),
          signature: g.signature,
        })),
      });
      queryClient.invalidateQueries({ queryKey: ["loans"] });
      setShowSuccess(true);
    } catch (err) {
      if (err instanceof LoanApplicationRejection && err.reason === "insufficient_contributions") {
        const e = (err.data as InsufficientContributionsError).eligibility;
        setAlertModal({
          tone: "ochre",
          title: "Not Eligible Yet",
          message: `You need contributions in ${e.required_count} different months to apply. You have ${e.verified_count} — ${e.short_by} to go.`,
        });
      } else if (err instanceof LoanApplicationRejection && err.reason === "active_loan_exists") {
        setAlertModal({
          tone: "ochre",
          title: "You Already Have a Loan",
          message:
            "You can only hold one active loan at a time. Please finish repaying your current loan before applying again.",
        });
      } else {
        setAlertModal({
          tone: "terracotta",
          title: "Application Failed",
          message:
            err instanceof Error
              ? err.message
              : "Could not submit your application. Please try again.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const signedCount = guarantors.filter((g) => g.signature).length;

  return (
    <>
      <WizardScreen
        topTitle="Loan application"
        topRight={`${step} of ${TOTAL_STEPS}`}
        step={step}
        totalSteps={TOTAL_STEPS}
        {...STEPS[step]}
        onBack={handleBack}
        onNext={handleNext}
        onSubmit={handleSubmit}
        submitTitle="Submit application"
        submitting={isSubmitting}
        contentStyle={styles.content}
      >
        {step === 1 && (
          <>
            <Card style={styles.card}>
              <AmountInput
                label="Loan amount"
                value={amount}
                onChangeText={setAmount}
                error={errors.amount}
                helper={`From ${formatMoney(minAmount)} to ${formatMoney(maxAmount)} · ${interestRate}% flat interest`}
              />
            </Card>
            <View style={styles.group}>
              <SectionHeader title="Loan category" />
              <PurposeSelector
                selectedType={type}
                onSelectType={(next) => {
                  setType(next);
                  setErrors((e) => ({ ...e, type: undefined }));
                }}
              />
              {errors.type && (
                <Text variant="caption" weight="semibold" color="terracottaText">
                  {errors.type}
                </Text>
              )}
            </View>
            <FormFields
              specs={PURPOSE_FIELDS}
              values={{ purpose }}
              errors={errors}
              onChange={(_, t) => {
                setPurpose(t);
                setErrors((e) => ({ ...e, purpose: undefined }));
              }}
            />
          </>
        )}

        {step === 2 && (
          <>
            <Notice
              icon="shield-check"
              title="Pre-filled from Profile"
              message="These details go on your loan bond exactly as you enter them. The loan is paid to the bank account on your profile, so change it there if it is wrong."
            />
            <Card style={styles.card}>
              <Text variant="titleSm">Address and phone</Text>
              <FormFields
                specs={APPLICANT_CONTACT_FIELDS}
                values={applicant}
                errors={errors}
                onChange={updateApplicant}
              />
            </Card>
            <Card style={styles.card}>
              <Text variant="titleSm">Where the loan is paid</Text>
              <FormFields
                specs={APPLICANT_BANK_FIELDS}
                values={applicant}
                errors={errors}
                onChange={updateApplicant}
              />
            </Card>
          </>
        )}

        {step === 3 && (
          <>
            <Card style={styles.card}>
              <TermSlider value={term} onValueChange={setTerm} min={minTerm} max={maxTerm} />
              {errors.term && (
                <Text variant="caption" weight="semibold" color="terracottaText">
                  {errors.term}
                </Text>
              )}
            </Card>
            <LoanPlanCard
              principal={principal}
              interestRate={interestRate}
              totalInterest={loanDetails.totalInterest}
              totalRepayment={loanDetails.totalRepayment}
              monthlyPayment={loanDetails.monthlyPayment}
              installments={loanDetails.installments}
            />
            <Notice
              tone="success"
              icon="calendar-check"
              title={`${loanDetails.graceMonths} month grace period included`}
              message="No payment is due in the first month after payout. Payments start in month 2."
            />
            <ScheduleCard
              schedule={schedule}
              graceMonths={loanDetails.graceMonths}
              total={loanDetails.totalRepayment}
            />
          </>
        )}

        {step === 4 && (
          <>
            <Notice
              icon="users"
              title="Cooperative Policy (Part B)"
              message="You need three guarantors. Each one gives their details and signs on this phone."
            />
            {guarantors.map((g, i) => (
              <Card key={i} style={styles.card}>
                <View style={styles.guarantorHead}>
                  <View style={styles.flex}>
                    <Text variant="titleSm">Guarantor {i + 1}</Text>
                    <Text variant="caption" color="muted">
                      {g.full_name.trim() || "Details and signature needed"}
                    </Text>
                  </View>
                  <Badge
                    label={g.signature ? "Signed" : "Not signed"}
                    status={g.signature ? "success" : "pending"}
                    icon={g.signature ? "check" : undefined}
                  />
                </View>
                <FormFields
                  specs={GUARANTOR_SPECS[i]}
                  values={g}
                  onChange={(key, value) => setGuarantor(i, { [key]: value })}
                />
                {errors[`guarantor_${i}`] && (
                  <Notice tone="danger" message={errors[`guarantor_${i}`] ?? ""} />
                )}
              </Card>
            ))}
          </>
        )}

        {step === 5 && (
          <>
            <DetailRows
              title="Application summary"
              action={{ label: "Edit", onPress: () => setStep(1) }}
              rows={[
                { label: "Loan principal", value: formatMoney(principal) },
                { label: "Category", value: type ? getLoanTypeConfig(type).label : "" },
                { label: "Purpose", value: purpose.trim() },
                { label: "Tenure", value: `${term} months (${loanDetails.graceMonths} grace)` },
                {
                  label: "Monthly installment",
                  value: `${formatMoney(loanDetails.monthlyPayment)} × ${loanDetails.installments}`,
                },
                { label: "Total interest", value: formatMoney(loanDetails.totalInterest) },
                { label: "Total repayable", value: formatMoney(loanDetails.totalRepayment) },
                {
                  label: "Paid to",
                  value: `${applicant.bank_name.trim()} · ${applicant.bank_account.trim()}`,
                },
                { label: "Address", value: applicant.address.trim() },
              ]}
            />
            <Card style={styles.card}>
              <View style={styles.guarantorHead}>
                <Text variant="titleSm" style={styles.flex}>
                  Guarantors
                </Text>
                <Badge label={`${signedCount} of ${guarantors.length} signed`} status="success" />
              </View>
              {guarantors.map((g, idx) => (
                <View key={idx} style={styles.guarantorHead}>
                  <Avatar name={g.full_name.trim() || `Guarantor ${idx + 1}`} size={36} />
                  <View style={styles.flex}>
                    <Text variant="body" weight="semibold">
                      {g.full_name.trim() || `Guarantor ${idx + 1}`}
                    </Text>
                    <Text variant="caption" color="muted">
                      {g.bank_name.trim()} · {g.phone.trim()}
                    </Text>
                  </View>
                  {Boolean(g.signature) && (
                    <Icon name="check" size={18} color="kolaText" strokeWidth={2.5} />
                  )}
                </View>
              ))}
            </Card>
            <Notice
              tone="warm"
              icon="file-text"
              title="Loan bond and undertaking"
              message={`By signing below, you agree to use this loan solely for the stated purpose and to repay it in ${loanDetails.installments} equal monthly installments of ${formatMoney(loanDetails.monthlyPayment)}. You affirm all details are true and understand this deed is legally binding.`}
            />
            <FormFields
              specs={BORROWER_SIG_FIELDS}
              values={{ borrower_signature: borrowerSignature }}
              errors={errors}
              onChange={(_, sig) => {
                setBorrowerSignature(sig);
                setErrors((e) => ({ ...e, borrower_signature: undefined }));
              }}
            />
          </>
        )}
      </WizardScreen>

      <SuccessModal
        visible={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          router.replace("/(tabs)/loans");
        }}
        title="Loan Request Submitted"
        message="Your application, guarantors and signature have been received. The Secretary and President will review it."
      />

      <InfoModal
        visible={alertModal !== null}
        onClose={() => setAlertModal(null)}
        icon="info"
        tone={alertModal?.tone ?? "terracotta"}
        title={alertModal?.title ?? ""}
        message={alertModal?.message ?? ""}
        primaryButtonText="Close"
        onPrimaryPress={() => setAlertModal(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[5], paddingTop: spacing[1] },
  card: { gap: spacing[4], padding: 18 },
  group: { gap: spacing[3] },
  flex: { flex: 1 },
  guarantorHead: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
});
