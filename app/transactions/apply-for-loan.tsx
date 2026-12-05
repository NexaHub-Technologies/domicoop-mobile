import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { setScrollViewNativeProps } from '@/utils/scrollViewNativeProps';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { spacing } from '@/constants/theme';
import { Avatar } from '@/components/common/Avatar';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { DetailRows } from '@/components/common/DetailRows';
import { FormHeading } from '@/components/common/FormHeading';
import { Icon } from '@/components/common/Icon';
import { Input } from '@/components/common/Input';
import { Notice } from '@/components/common/Notice';
import { Screen } from '@/components/common/Screen';
import { SectionHeader } from '@/components/common/SectionHeader';
import { Text } from '@/components/common/Text';
import { TopBar } from '@/components/common/TopBar';
import { AmountInput } from '@/components/forms/AmountInput';
import { PurposeSelector } from '@/components/forms/PurposeSelector';
import { TermSlider } from '@/components/forms/TermSlider';
import { SignaturePad } from '@/components/forms/SignaturePad';
import { LoanPlanCard } from '@/components/loans/LoanPlanCard';
import { ScheduleCard } from '@/components/loans/ScheduleCard';
import { SuccessModal } from '@/components/modals/SuccessModal/index';
import { InfoModal } from '@/components/modals/InfoModal';
import { loanConfig, calculateLoan, buildSchedulePreview, getLoanTypeConfig } from '@/constants/loans';
import { loansApi, LoanApplicationRejection } from '@/lib/api/loans.api';
import type { LoanGuarantorInput } from '@/lib/api/loans.api';
import { members } from '@/lib/api/members.api';
import type { LoanType, InsufficientContributionsError, ActiveLoanExistsError } from '@/lib/types/loans';
import { parseNairaInput, toApiAmount } from '@/lib/utils/currency';
import { formatMoney } from '@/lib/utils/format';

const MIN_PURPOSE_LENGTH = 10;

/**
 * 1 amount & purpose · 2 applicant (Part A) · 3 terms & schedule (Part A item 8)
 * · 4 guarantors (Part B) · 5 review & sign (Part A item 9)
 */
type Step = 1 | 2 | 3 | 4 | 5;
const TOTAL_STEPS = 5;

const STEPS: Record<Step, { title: string; subtitle: string }> = {
  1: {
    title: 'How much, and what for?',
    subtitle: 'The Credit Committee reviews each request against your savings and standing.',
  },
  2: {
    title: 'Your details',
    subtitle: 'Check the address and bank account that go on your loan bond.',
  },
  3: {
    title: 'Terms & repayment',
    subtitle: 'Choose how long you need, then check your monthly plan.',
  },
  4: {
    title: 'Your three guarantors',
    subtitle: 'Each guarantor gives their details and signs on this phone.',
  },
  5: {
    title: 'Review & sign bond',
    subtitle: 'Check everything, then sign your borrower bond.',
  },
};

const emptyGuarantor = (): LoanGuarantorInput => ({
  full_name: '',
  bank_name: '',
  bank_account: '',
  phone: '',
  signature: '',
});

export default function ApplyForLoanScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<Step>(1);

  // Step 1 — amount & purpose
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<LoanType | null>(null);
  const [purpose, setPurpose] = useState('');

  // Step 2 — Part A applicant details. Prefilled from the profile. The address
  // and phone can be edited, because the server stores them as a snapshot on the
  // bond. The bank account can't: the loan is only paid to the one on the profile.
  const [address, setAddress] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [phone, setPhone] = useState('');

  // Step 3 — terms
  const [term, setTerm] = useState(loanConfig.maxTerm);

  // What the cooperative lends at right now.
  const { data: serverTerms } = useQuery({
    queryKey: ['loan-terms'],
    queryFn: loansApi.getTerms,
  });
  const interestRate = serverTerms?.interest_rate ?? loanConfig.defaultInterestRate;
  const minAmount = serverTerms?.min_amount ?? loanConfig.minAmount;
  const maxAmount = serverTerms?.max_amount ?? loanConfig.maxAmount;
  const minTerm = serverTerms?.min_tenure_months ?? loanConfig.minTerm;
  const maxTerm = serverTerms?.max_tenure_months ?? loanConfig.maxTerm;

  // Step 4 — Part B
  const [guarantors, setGuarantors] = useState<LoanGuarantorInput[]>([
    emptyGuarantor(),
    emptyGuarantor(),
    emptyGuarantor(),
  ]);

  // Step 5 — Part A item 9
  const [borrowerSignature, setBorrowerSignature] = useState('');

  // Lock ScrollView while signing so the signature boxes stay firmly in place
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const scrollViewRef = useRef<ScrollViewInstance>(null);

  const handleBeginSigning = useCallback(() => {
    setScrollEnabled(false);
    try {
      setScrollViewNativeProps(scrollViewRef.current, { scrollEnabled: false });
    } catch {
      // Ignore if the host element rejects the update
    }
  }, []);

  const handleEndSigning = useCallback(() => {
    setScrollEnabled(true);
    try {
      setScrollViewNativeProps(scrollViewRef.current, { scrollEnabled: true });
    } catch {
      // Ignore if the host element rejects the update
    }
  }, []);

  // Each step starts at its top. Without this the form kept the previous
  // step's offset, so step 4 opened halfway down, on a signature pad.
  useEffect(() => {
    setScrollEnabled(true);
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [eligibilityError, setEligibilityError] =
    useState<InsufficientContributionsError | null>(null);
  const [activeLoanError, setActiveLoanError] =
    useState<ActiveLoanExistsError | null>(null);

  // Seed Part A from the member's profile so they confirm rather than retype.
  useEffect(() => {
    let cancelled = false;
    members
      .getProfile()
      .then((p) => {
        if (cancelled) return;
        setAddress((v) => v || p.address || '');
        setBankName((v) => v || p.bank_name || '');
        setBankAccount((v) => v || p.bank_account || '');
        setPhone((v) => v || p.phone || '');
      })
      .catch(() => {
        // Prefill is a convenience; the fields stay editable either way.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loanDetails = useMemo(() => {
    const numericAmount = parseNairaInput(amount) || 0;
    return calculateLoan(numericAmount, term, interestRate);
  }, [amount, term, interestRate]);

  const schedule = useMemo(() => {
    const numericAmount = parseNairaInput(amount) || 0;
    if (numericAmount <= 0) return [];
    return buildSchedulePreview(numericAmount, term, interestRate);
  }, [amount, term, interestRate]);

  const setGuarantor = useCallback(
    (index: number, patch: Partial<LoanGuarantorInput>) => {
      setGuarantors((prev) =>
        prev.map((g, i) => (i === index ? { ...g, ...patch } : g)),
      );
      setErrors((e) => ({ ...e, [`guarantor_${index}`]: undefined }));
    },
    [],
  );

  const validateStep = useCallback(
    (target: Step): boolean => {
      const next: Record<string, string | undefined> = {};
      const numericAmount = parseNairaInput(amount) || 0;

      if (target === 1) {
        if (!amount || numericAmount < minAmount) {
          next.amount = `Minimum loan amount is ₦${minAmount.toLocaleString()}`;
        } else if (numericAmount > maxAmount) {
          next.amount = `Maximum loan amount is ₦${maxAmount.toLocaleString()}`;
        }
        if (!type) next.type = 'Please select a loan type';
        if (purpose.trim().length < MIN_PURPOSE_LENGTH) {
          next.purpose = `Please describe your purpose (at least ${MIN_PURPOSE_LENGTH} characters)`;
        }
      }

      if (target === 2) {
        if (address.trim().length < 5) next.address = 'Your address is required';
        if (bankName.trim().length < 2) next.bank_name = 'Add your bank on your profile first';
        if (bankAccount.trim().length < 10) {
          next.bank_account = 'Add your account number on your profile first';
        }
        if (phone.trim().length < 7) next.phone = 'A phone number is required';
      }

      if (target === 3 && loanDetails.installments < 1) {
        next.term = `A ${term}-month term is all grace and leaves no installments`;
      }

      if (target === 4) {
        guarantors.forEach((g, i) => {
          if (
            g.full_name.trim().length < 2 ||
            g.bank_name.trim().length < 2 ||
            g.bank_account.trim().length < 10 ||
            g.phone.trim().length < 7
          ) {
            next[`guarantor_${i}`] = 'All fields are required for this guarantor';
          } else if (!g.signature) {
            next[`guarantor_${i}`] = 'This guarantor still needs to sign';
          }
        });
      }

      if (target === 5 && !borrowerSignature) {
        next.borrower_signature = 'Please sign to submit your application';
      }

      setErrors(next);
      return Object.keys(next).length === 0;
    },
    [
      amount, type, purpose, address, bankName, bankAccount, phone,
      guarantors, borrowerSignature, loanDetails.installments, term,
      minAmount, maxAmount,
    ],
  );

  const handleNext = () => {
    if (!validateStep(step)) return;
    if (step < TOTAL_STEPS) setStep((s) => (s + 1) as Step);
  };

  const handleBack = () => {
    if (step > 1) {
      setErrors({});
      setStep((s) => (s - 1) as Step);
      return;
    }
    router.back();
  };

  const handleSubmit = async () => {
    if (!validateStep(5) || !type) return;

    setIsSubmitting(true);
    try {
      // Whole Naira, ≤ 2dp, range-checked — the server validates with strict
      // t.Number and rejects strings / out-of-range values (currency-contract.md).
      await loansApi.apply({
        amount: toApiAmount(parseNairaInput(amount), minAmount),
        purpose: purpose.trim(),
        type,
        tenure_months: term,
        applicant_address: address.trim(),
        applicant_bank_name: bankName.trim(),
        applicant_bank_account: bankAccount.trim(),
        applicant_phone: phone.trim(),
        borrower_signature: borrowerSignature,
        guarantors: guarantors.map((g) => ({
          full_name: g.full_name.trim(),
          bank_name: g.bank_name.trim(),
          bank_account: g.bank_account.trim(),
          phone: g.phone.trim(),
          signature: g.signature,
        })),
      });
      queryClient.invalidateQueries({ queryKey: ['loans'] });
      setShowSuccess(true);
    } catch (err) {
      if (err instanceof LoanApplicationRejection) {
        if (err.reason === 'insufficient_contributions') {
          setEligibilityError(err.data as InsufficientContributionsError);
        } else if (err.reason === 'active_loan_exists') {
          setActiveLoanError(err.data as ActiveLoanExistsError);
        }
      } else {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'Could not submit your application. Please try again.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    router.replace('/(tabs)/loans');
  };

  const principal = parseNairaInput(amount) || 0;
  const signedCount = guarantors.filter((g) => g.signature).length;

  return (
    <>
      <Screen
        keyboard
        scrollRef={scrollViewRef}
        scrollEnabled={scrollEnabled}
        contentStyle={styles.content}
        header={
          <TopBar title="Loan application" onBack={handleBack} right={`${step} of ${TOTAL_STEPS}`} />
        }
        footer={
          <View style={styles.footer}>
            {step > 1 && (
              <Button title="Back" onPress={handleBack} variant="secondary" style={styles.back} />
            )}
            {step < TOTAL_STEPS ? (
              <Button title="Continue" onPress={handleNext} style={styles.next} />
            ) : (
              <Button
                title="Submit application"
                onPress={handleSubmit}
                loading={isSubmitting}
                style={styles.next}
              />
            )}
          </View>
        }
      >
        <FormHeading {...STEPS[step]} step={{ current: step, total: TOTAL_STEPS }} />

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

            <Input
              label="Specific purpose"
              placeholder="Briefly describe what this loan will be used for…"
              value={purpose}
              onChangeText={(t) => {
                setPurpose(t);
                setErrors((e) => ({ ...e, purpose: undefined }));
              }}
              autoCapitalize="sentences"
              multiline
              error={errors.purpose}
              helper="Clear details help the Credit Committee decide."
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
              <Input
                label="Business or home address"
                placeholder="Your address"
                value={address}
                testID="loan-address"
                onChangeText={setAddress}
                autoCapitalize="sentences"
                multiline
                error={errors.address}
              />
              <Input
                label="Phone number"
                placeholder="+234 123 456 7890"
                value={phone}
                testID="loan-phone"
                onChangeText={setPhone}
                keyboardType="phone-pad"
                error={errors.phone}
              />
            </Card>
            <Card style={styles.card}>
              <Text variant="titleSm">Where the loan is paid</Text>
              <Input
                label="Bank"
                placeholder="e.g. First Bank of Nigeria"
                value={bankName}
                testID="loan-bank-name"
                onChangeText={setBankName}
                editable={false}
                error={errors.bank_name}
              />
              <Input
                label="Account number"
                placeholder="1234567890"
                value={bankAccount}
                testID="loan-bank-account"
                onChangeText={setBankAccount}
                editable={false}
                keyboardType="numeric"
                error={errors.bank_account}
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
                      {g.full_name.trim() || 'Details and signature needed'}
                    </Text>
                  </View>
                  {g.signature ? (
                    <Badge label="Signed" status="success" icon="check" />
                  ) : (
                    <Badge label="Not signed" status="pending" />
                  )}
                </View>
                <Input
                  label="Full name"
                  placeholder="Their full name"
                  value={g.full_name}
                  testID={`guarantor-${i + 1}-name`}
                  onChangeText={(v) => setGuarantor(i, { full_name: v })}
                  autoCapitalize="words"
                />
                <Input
                  label="Name of bank"
                  placeholder="e.g. Zenith Bank"
                  value={g.bank_name}
                  testID={`guarantor-${i + 1}-bank`}
                  onChangeText={(v) => setGuarantor(i, { bank_name: v })}
                  autoCapitalize="words"
                />
                <Input
                  label="Account number"
                  placeholder="1234567890"
                  value={g.bank_account}
                  testID={`guarantor-${i + 1}-account`}
                  onChangeText={(v) => setGuarantor(i, { bank_account: v })}
                  keyboardType="numeric"
                />
                <Input
                  label="Phone number"
                  placeholder="+234 123 456 7890"
                  value={g.phone}
                  testID={`guarantor-${i + 1}-phone`}
                  onChangeText={(v) => setGuarantor(i, { phone: v })}
                  keyboardType="phone-pad"
                />
                <SignaturePad
                  label={`Guarantor ${i + 1} signature`}
                  helper={`Guarantor ${i + 1} signs in the box to agree to this bond.`}
                  value={g.signature || null}
                  testID={`guarantor-${i + 1}-signature`}
                  onChange={(sig) => setGuarantor(i, { signature: sig ?? '' })}
                  onBegin={handleBeginSigning}
                  onEnd={handleEndSigning}
                />
                {errors[`guarantor_${i}`] && (
                  <Notice tone="danger" message={errors[`guarantor_${i}`] ?? ''} />
                )}
              </Card>
            ))}
          </>
        )}

        {step === 5 && (
          <>
            <DetailRows
              title="Application summary"
              action={{ label: 'Edit', onPress: () => setStep(1) }}
              rows={[
                { label: 'Loan principal', value: formatMoney(principal) },
                { label: 'Category', value: type ? getLoanTypeConfig(type).label : '' },
                { label: 'Purpose', value: purpose.trim() },
                { label: 'Tenure', value: `${term} months (${loanDetails.graceMonths} grace)` },
                {
                  label: 'Monthly installment',
                  value: `${formatMoney(loanDetails.monthlyPayment)} × ${loanDetails.installments}`,
                },
                { label: 'Total interest', value: formatMoney(loanDetails.totalInterest) },
                { label: 'Total repayable', value: formatMoney(loanDetails.totalRepayment) },
                { label: 'Paid to', value: `${bankName.trim()} · ${bankAccount.trim()}` },
                { label: 'Address', value: address.trim() },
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
                  {Boolean(g.signature) && <Icon name="check" size={18} color="kolaText" strokeWidth={2.5} />}
                </View>
              ))}
            </Card>

            <Notice
              tone="warm"
              icon="file-text"
              title="Loan bond and undertaking"
              message={`By signing below, you agree to use this loan solely for the stated purpose and to repay it in ${loanDetails.installments} equal monthly installments of ${formatMoney(loanDetails.monthlyPayment)}. You affirm all details are true and understand this deed is legally binding.`}
            />

            <SignaturePad
              label="Your signature"
              value={borrowerSignature || null}
              testID="borrower-signature"
              onChange={(sig) => {
                setBorrowerSignature(sig ?? '');
                setErrors((e) => ({ ...e, borrower_signature: undefined }));
              }}
              error={errors.borrower_signature}
              onBegin={handleBeginSigning}
              onEnd={handleEndSigning}
            />
          </>
        )}
      </Screen>

      <SuccessModal
        visible={showSuccess}
        onClose={handleSuccessClose}
        title="Loan Request Submitted"
        message="Your application, guarantors and signature have been received. The Secretary and President will review it."
      />

      <InfoModal
        visible={submitError !== null}
        onClose={() => setSubmitError(null)}
        icon="info"
        tone="terracotta"
        title="Application Failed"
        message={submitError ?? ''}
        primaryButtonText="Close"
        onPrimaryPress={() => setSubmitError(null)}
      />

      <InfoModal
        visible={eligibilityError !== null}
        onClose={() => setEligibilityError(null)}
        icon="info"
        tone="ochre"
        title="Not Eligible Yet"
        message={
          eligibilityError
            ? `You need contributions in ${eligibilityError.eligibility.required_count} different months to apply. You have ${eligibilityError.eligibility.verified_count} — ${eligibilityError.eligibility.short_by} to go.`
            : ''
        }
        primaryButtonText="Close"
        onPrimaryPress={() => setEligibilityError(null)}
      />

      <InfoModal
        visible={activeLoanError !== null}
        onClose={() => setActiveLoanError(null)}
        icon="info"
        tone="ochre"
        title="You Already Have a Loan"
        message="You can only hold one active loan at a time. Please finish repaying your current loan before applying again."
        primaryButtonText="Close"
        onPrimaryPress={() => setActiveLoanError(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[5], paddingTop: spacing[1] },
  card: { gap: spacing[4], padding: 18 },
  group: { gap: spacing[3] },
  flex: { flex: 1 },
  guarantorHead: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  footer: { flexDirection: 'row', gap: 10 },
  back: { flex: 1 },
  next: { flex: 2 },
});
