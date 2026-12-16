import React, { useState, useCallback, useEffect, useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { NIGERIAN_BANKS } from "@/constants/banks";
import { spacing } from "@/constants/theme";
import {
  Button,
  Card,
  CheckRow,
  DetailRows,
  FormFields,
  InfoModal,
  KenteStripe,
  Notice,
  ProfileImagePicker,
  Text,
  WizardScreen,
  field,
  validateFields,
  type FieldSpec,
} from "@/components/ui";
import type { SignUpData, SignUpErrors, SignUpStep } from "@/types";
import { auth } from "@/lib/api/auth.api";
import { registration } from "@/lib/api/registration.api";
import { useRegistrationWindow } from "@/hooks/useRegistrationWindow";
import { usePaystackPayment } from "@/hooks/usePaystackPayment";
import { couldNotStart } from "@/lib/payments";
import type { Checkout } from "@/lib/types/payments";
import { formatMoney } from "@/lib/utils/format";
import { ApiError } from "@/lib/http";

const BANK_OPTIONS = NIGERIAN_BANKS.map((b) => ({
  value: b.value,
  label: `${b.label} (${b.value})`,
}));
const SEX_OPTIONS = ["Male", "Female"].map((v) => ({ value: v, label: v }));
const MARITAL_OPTIONS = ["Single", "Married", "Divorced", "Widowed"].map((v) => ({
  value: v,
  label: v,
}));
const TOTAL_STEPS = 6;

const STEP_COPY: Record<SignUpStep, { title: string; subtitle: string }> = {
  1: { title: "Create your account", subtitle: "Enter your email and create a password." },
  2: { title: "Personal information", subtitle: "Tell us a bit about yourself." },
  3: { title: "Work & business", subtitle: "What you do, and who referred you." },
  4: { title: "Bank & subscription", subtitle: "Bank details and your monthly subscription." },
  5: { title: "Photo & signature", subtitle: "Add a photo and sign your application." },
  6: { title: "Review & pay", subtitle: "Check your details and pay the registration fee." },
};

const FORM_KEYS = [
  "email",
  "password",
  "full_name",
  "sex",
  "date_of_birth",
  "phone",
  "whatsapp_number",
  "marital_status",
  "address",
  "id_card_number",
  "next_of_kin",
  "place_of_work",
  "type_of_business",
  "bank_name",
  "bank_account",
  "bank_code",
  "referred_by",
  "monthly_subscription",
  "avatar_url",
  "signature",
] as const;

const INITIAL_FORM = Object.fromEntries(FORM_KEYS.map((k) => [k, ""])) as unknown as SignUpData;

const f = field<SignUpData>;

const STATIC_STEPS: Partial<Record<SignUpStep, FieldSpec<SignUpData>[]>> = {
  1: [
    f("email", "Email address", "your@email.com", {
      kind: "email",
      rules: { email: "Valid email is required" },
    }),
    f("password", "Password", "Create a strong password", {
      kind: "password",
      strength: true,
      rules: { minLen: [8, "Password must be at least 8 characters"] },
    }),
  ],
  2: [
    f("full_name", "Full name", "Enter your full name", {
      kind: "words",
      rules: { minLen: [2, "Full name must be at least 2 characters"] },
    }),
    f("sex", "Sex", undefined, {
      kind: "segmented",
      options: SEX_OPTIONS,
      rules: { required: "Please select an option" },
    }),
    f("date_of_birth", "Date of birth", "YYYY-MM-DD", {
      kind: "date",
      helper: "For example 1990-04-27",
      rules: { isoDate: ["Use the format YYYY-MM-DD", "That is not a real date"] },
    }),
    f("marital_status", "Marital status", "Select", {
      kind: "select",
      options: MARITAL_OPTIONS,
      rules: { required: "Please select an option" },
    }),
    f("phone", "Phone number", "+234 801 234 5678", {
      kind: "phone",
      rules: { minLen: [10, "Valid phone number is required"] },
    }),
    f("whatsapp_number", "WhatsApp number (optional)", "+234 801 234 5678", {
      kind: "phone",
      helper: "Leave blank if it is the same as your phone number",
    }),
    f("address", "Address", "Enter your full address", {
      kind: "multiline",
      numberOfLines: 3,
      rules: { minLen: [5, "Address is required"] },
    }),
    f("id_card_number", "ID card number", "NIN, voter’s card or driver’s licence", {
      kind: "chars",
      rules: { minLen: [4, "ID card number is required"] },
    }),
    f("next_of_kin", "Next of kin", "Name – phone number", {
      kind: "words",
      helper: "We call this person in an emergency",
      rules: { minLen: [2, "Next of kin is required"] },
    }),
  ],
  3: [
    f("place_of_work", "Place of work", "Employer or business name", {
      kind: "words",
      rules: { minLen: [2, "Place of work is required"] },
    }),
    f("type_of_business", "Type of business", "Trading, teaching, tailoring…", {
      kind: "sentences",
      rules: { minLen: [2, "Type of business is required"] },
    }),
    f("referred_by", "Who referred you? (optional)", "Name of the member who introduced you", {
      kind: "words",
      helper: "Leave blank if nobody referred you",
    }),
  ],
  5: [
    f("signature", "Signature", undefined, {
      kind: "signature",
      helper: "Your signature completes the membership form, exactly as it would on paper.",
      rules: { required: "Please sign to continue" },
    }),
  ],
};

export default function SignUpScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { isOpen, window: win, isLoading: windowLoading } = useRegistrationWindow();
  const { pay } = usePaystackPayment();

  const [currentStep, setCurrentStep] = useState<SignUpStep>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [paid, setPaid] = useState<{ email: string; reference: string } | null>(null);
  const [formData, setFormData] = useState<SignUpData>(INITIAL_FORM);

  const registrationFee = win?.registration_fee ?? 20000;
  const socialFee = win?.social_fee ?? 1000;
  const totalDue = win?.total_due ?? registrationFee + socialFee;
  const minSub = win?.min_monthly_subscription ?? 5000;
  const maxSub = win?.max_monthly_subscription ?? 50000;

  useEffect(() => {
    if (!windowLoading && !isOpen) router.replace("/registration-closed");
  }, [windowLoading, isOpen, router]);

  const updateField = useCallback((key: keyof SignUpData, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }, []);

  const step4Fields = useMemo<FieldSpec<SignUpData>[]>(
    () => [
      f("bank_code", "Bank", "Choose your bank", {
        kind: "select",
        options: BANK_OPTIONS,
        rules: { required: "Please select a bank" },
        onSelect: (v) => {
          const bank = NIGERIAN_BANKS.find((b) => b.value === v);
          if (bank) updateField("bank_name", bank.label);
        },
      }),
      f("bank_account", "Account number", "1234567890", {
        kind: "numeric",
        rules: { minLen: [10, "Valid account number is required"] },
      }),
      f("monthly_subscription", "Monthly subscription", String(minSub), {
        kind: "numeric",
        helper: `Between ${formatMoney(minSub)} and ${formatMoney(maxSub)} per month`,
        rules: {
          custom: (v) => {
            const sub = Number(v);
            if (!v || !Number.isFinite(sub)) return "Enter your monthly subscription";
            if (sub < minSub || sub > maxSub)
              return `Must be between ${formatMoney(minSub)} and ${formatMoney(maxSub)}`;
          },
        },
      }),
    ],
    [minSub, maxSub, updateField],
  );

  const activeFields = currentStep === 4 ? step4Fields : (STATIC_STEPS[currentStep] ?? []);

  const handleNext = () => {
    const e: SignUpErrors = validateFields(activeFields, formData);
    if (currentStep === 4 && formData.bank_name.length < 2) e.bank_name = "Bank name is required";
    setErrors(e);
    if (Object.keys(e).length === 0 && currentStep < TOTAL_STEPS) {
      setCurrentStep((currentStep + 1) as SignUpStep);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((currentStep - 1) as SignUpStep);
    else router.back();
  };

  const submitApplication = async (paymentReference: string) => {
    try {
      await registration.apply({
        ...formData,
        whatsapp_number: formData.whatsapp_number || undefined,
        referred_by: formData.referred_by || undefined,
        monthly_subscription: Number(formData.monthly_subscription),
        avatar_url: formData.avatar_url || undefined,
        signature: formData.signature || undefined,
        payment_reference: paymentReference,
      });
      await auth.login(formData.email, formData.password);
      setShowSuccessModal(true);
    } catch (error) {
      const msg =
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Registration failed. Please try again.";
      setErrors({
        general: `${msg}\n\nYour payment went through. You can try again and you will not be charged twice. Your payment reference is ${paymentReference} — quote it if you need to contact support.`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!acceptedTerms) {
      setErrors({ terms: "Please accept the membership terms to continue." });
      return;
    }
    setIsLoading(true);
    setErrors({});
    if (paid?.email === formData.email) {
      await submitApplication(paid.reference);
      return;
    }

    let checkout: Checkout;
    try {
      checkout = await registration.startPayment({
        email: formData.email,
        monthly_subscription: Number(formData.monthly_subscription),
      });
    } catch (error) {
      setIsLoading(false);
      setErrors({ general: couldNotStart(error) });
      return;
    }

    pay({
      checkout,
      title: "Membership registration",
      details: { Applicant: formData.full_name },
      onSuccess: ({ reference }) => {
        setPaid({ email: formData.email, reference });
        void submitApplication(reference);
      },
      onCancel: () => {
        setIsLoading(false);
        setErrors({ general: "Payment was cancelled. Your details are still here." });
      },
      onError: () => {
        setIsLoading(false);
        setErrors({ general: "We could not start the payment. Please try again." });
      },
    });
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    router.replace("/(tabs)");
  };

  return (
    <>
      <WizardScreen
        topTitle="Become a member"
        step={currentStep}
        totalSteps={TOTAL_STEPS}
        {...STEP_COPY[currentStep]}
        onBack={handleBack}
        onNext={handleNext}
        contentStyle={styles.content}
        finalFooter={
          <>
            <Button
              title={isLoading ? "Processing..." : `Pay ${formatMoney(totalDue)}`}
              icon="lock"
              onPress={handleSubmit}
              loading={isLoading}
              fullWidth
            />
            <Text variant="caption" color="muted" align="center">
              Secured by Paystack · card, transfer or USSD
            </Text>
          </>
        }
      >
        <View style={styles.fields}>
          {currentStep === 5 && (
            <View style={styles.photo}>
              <ProfileImagePicker
                image={formData.avatar_url || null}
                name={formData.full_name || "New User"}
                onImageSelect={(uri) => updateField("avatar_url", uri)}
              />
              <Text variant="label" weight="regular" color="muted" align="center">
                Tap the camera to add a photo. It is optional, but it helps officers know who you
                are.
              </Text>
            </View>
          )}

          {activeFields.length > 0 && (
            <FormFields
              specs={activeFields}
              values={formData}
              errors={errors}
              onChange={updateField}
            />
          )}

          {currentStep === 4 && (
            <Notice message="We need your bank details to pay your dividends and withdrawals." />
          )}

          {currentStep === 6 && (
            <>
              <DetailRows
                title="Your details"
                action={{ label: "Edit", onPress: () => setCurrentStep(1) }}
                rows={[
                  { label: "Name", value: formData.full_name },
                  { label: "Email", value: formData.email },
                  { label: "Phone", value: formData.phone },
                  { label: "Date of birth", value: formData.date_of_birth },
                  { label: "Address", value: formData.address },
                  { label: "Place of work", value: formData.place_of_work },
                  { label: "Bank", value: `${formData.bank_name} · ${formData.bank_account}` },
                  {
                    label: "Monthly subscription",
                    value: formatMoney(Number(formData.monthly_subscription || 0)),
                  },
                ]}
              />
              <Card tone="night" padded={false}>
                <View style={styles.fees}>
                  <Text variant="titleSm" color="onNight">
                    Registration fees
                  </Text>
                  {(
                    [
                      ["Registration fee", registrationFee],
                      ["Social fee", socialFee],
                    ] as const
                  ).map(([label, amount]) => (
                    <View key={label} style={styles.feeRow}>
                      <Text variant="body" color="onNightMuted" style={styles.feeLabel}>
                        {label}
                      </Text>
                      <Text variant="body" color="onNight">
                        {formatMoney(amount)}
                      </Text>
                    </View>
                  ))}
                  <View style={[styles.rule, { backgroundColor: colors.onNightMuted }]} />
                  <View style={styles.feeRow}>
                    <Text variant="body" weight="semibold" color="onNight" style={styles.feeLabel}>
                      Total due now
                    </Text>
                    <Text variant="titleLg" color="goldOnNight">
                      {formatMoney(totalDue)}
                    </Text>
                  </View>
                  <Text variant="caption" color="onNightMuted">
                    The registration fee is non-refundable. Payment is taken once, now, and your
                    membership stays pending until an officer approves it.
                  </Text>
                </View>
                <KenteStripe on="night" />
              </Card>
              <CheckRow
                label="I understand that non-payment of my subscription for three consecutive months results in automatic withdrawal from the cooperative, and that the registration fee is non-refundable."
                checked={acceptedTerms}
                onChange={(checked) => {
                  setAcceptedTerms(checked);
                  if (errors.terms) setErrors((p) => ({ ...p, terms: undefined }));
                }}
                error={errors.terms}
              />
              {errors.general && <Notice tone="danger" message={errors.general} />}
            </>
          )}
        </View>

        {currentStep === 1 && (
          <>
            <View style={styles.spacer} />
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/sign-in")}
              style={styles.signIn}
            >
              <Text variant="body" color="muted" align="center">
                Already a member?{" "}
                <Text variant="body" weight="bold" color="primaryText">
                  Sign in
                </Text>
              </Text>
            </Pressable>
          </>
        )}
      </WizardScreen>

      <InfoModal
        visible={showSuccessModal}
        onClose={handleSuccessClose}
        icon="check-circle"
        title="Welcome to DOMICOOP!"
        message="Your application and registration fee have been received. Your membership is pending approval — an officer will review it shortly."
        primaryButtonText="Go to my passbook"
        onPrimaryPress={handleSuccessClose}
        showCloseButton={false}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing[2] },
  fields: { gap: spacing[4] },
  photo: { alignItems: "center", gap: spacing[3], paddingHorizontal: spacing[4] },
  fees: { padding: 18, gap: 10 },
  feeRow: { flexDirection: "row", alignItems: "baseline", gap: spacing[3] },
  feeLabel: { flex: 1 },
  rule: { height: 1, marginVertical: spacing[1], opacity: 0.25 },
  spacer: { flex: 1 },
  signIn: { minHeight: 44, justifyContent: "center" },
});
