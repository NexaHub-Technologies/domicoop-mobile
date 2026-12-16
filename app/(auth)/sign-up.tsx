import React, { useState, useCallback, useEffect, useRef } from "react";
import { Pressable, StyleSheet, View, type ScrollViewInstance } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { NIGERIAN_BANKS } from "@/constants/banks";
import { spacing } from "@/constants/theme";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { CheckRow } from "@/components/common/CheckRow";
import { DetailRows } from "@/components/common/DetailRows";
import { FormHeading } from "@/components/common/FormHeading";
import { Input } from "@/components/common/Input";
import { KenteStripe } from "@/components/common/KenteStripe";
import { Notice } from "@/components/common/Notice";
import { Screen } from "@/components/common/Screen";
import { SegmentedControl } from "@/components/common/SegmentedControl";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { DropdownSelect } from "@/components/forms/DropdownSelect";
import { ProfileImagePicker } from "@/components/forms/ProfileImagePicker";
import { SignaturePad } from "@/components/forms/SignaturePad";
import { InfoModal } from "@/components/modals/InfoModal";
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
const SEX_OPTIONS = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
];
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

const INITIAL_FORM: SignUpData = {
  email: "",
  password: "",
  full_name: "",
  sex: "",
  date_of_birth: "",
  phone: "",
  whatsapp_number: "",
  marital_status: "",
  address: "",
  id_card_number: "",
  next_of_kin: "",
  place_of_work: "",
  type_of_business: "",
  bank_name: "",
  bank_account: "",
  bank_code: "",
  referred_by: "",
  monthly_subscription: "",
  avatar_url: "",
  signature: "",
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
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const [formData, setFormData] = useState<SignUpData>(INITIAL_FORM);

  const registrationFee = win?.registration_fee ?? 20000;
  const socialFee = win?.social_fee ?? 1000;
  const totalDue = win?.total_due ?? registrationFee + socialFee;
  const minSub = win?.min_monthly_subscription ?? 5000;
  const maxSub = win?.max_monthly_subscription ?? 50000;

  useEffect(() => {
    if (!windowLoading && !isOpen) router.replace("/registration-closed");
  }, [windowLoading, isOpen, router]);

  const goToStep = useCallback((next: SignUpStep) => {
    setCurrentStep(next);
    setScrollEnabled(true);
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  const handleBeginSigning = useCallback(() => setScrollEnabled(false), []);
  const handleEndSigning = useCallback(() => setScrollEnabled(true), []);

  const updateField = useCallback((field: keyof SignUpData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }, []);

  const validateStep = (step: SignUpStep): boolean => {
    const e: SignUpErrors = {};
    if (step === 1) {
      if (!formData.email.includes("@")) e.email = "Valid email is required";
      if (formData.password.length < 8) e.password = "Password must be at least 8 characters";
    } else if (step === 2) {
      if (formData.full_name.length < 2) e.full_name = "Full name must be at least 2 characters";
      if (!formData.sex) e.sex = "Please select an option";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(formData.date_of_birth))
        e.date_of_birth = "Use the format YYYY-MM-DD";
      else if (Number.isNaN(Date.parse(formData.date_of_birth)))
        e.date_of_birth = "That is not a real date";
      if (!formData.marital_status) e.marital_status = "Please select an option";
      if (formData.phone.length < 10) e.phone = "Valid phone number is required";
      if (formData.address.length < 5) e.address = "Address is required";
      if (formData.id_card_number.length < 4) e.id_card_number = "ID card number is required";
      if (formData.next_of_kin.length < 2) e.next_of_kin = "Next of kin is required";
    } else if (step === 3) {
      if (formData.place_of_work.length < 2) e.place_of_work = "Place of work is required";
      if (formData.type_of_business.length < 2) e.type_of_business = "Type of business is required";
    } else if (step === 4) {
      if (formData.bank_name.length < 2) e.bank_name = "Bank name is required";
      if (formData.bank_account.length < 10) e.bank_account = "Valid account number is required";
      if (!formData.bank_code) e.bank_code = "Please select a bank";
      const sub = Number(formData.monthly_subscription);
      if (!formData.monthly_subscription || !Number.isFinite(sub))
        e.monthly_subscription = "Enter your monthly subscription";
      else if (sub < minSub || sub > maxSub)
        e.monthly_subscription = `Must be between ${formatMoney(minSub)} and ${formatMoney(maxSub)}`;
    } else if (step === 5) {
      if (!formData.signature) e.signature = "Please sign to continue";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep) && currentStep < TOTAL_STEPS) {
      goToStep((currentStep + 1) as SignUpStep);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) goToStep((currentStep - 1) as SignUpStep);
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
      <Screen
        keyboard
        scrollRef={scrollViewRef}
        scrollEnabled={scrollEnabled}
        header={<TopBar title="Become a member" onBack={handleBack} />}
        contentStyle={styles.content}
        footer={
          currentStep === TOTAL_STEPS ? (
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
          ) : (
            <View style={styles.buttons}>
              {currentStep > 1 && (
                <Button title="Back" onPress={handleBack} variant="secondary" style={styles.back} />
              )}
              <Button title="Continue" onPress={handleNext} style={styles.next} />
            </View>
          )
        }
      >
        <FormHeading
          {...STEP_COPY[currentStep]}
          step={{ current: currentStep, total: TOTAL_STEPS }}
        />

        <View style={styles.fields}>
          {currentStep === 1 && (
            <>
              <Input
                label="Email address"
                placeholder="your@email.com"
                value={formData.email}
                onChangeText={(v) => updateField("email", v)}
                keyboardType="email-address"
                textContentType="username"
                autoComplete="email"
                error={errors.email}
              />
              <View style={styles.field}>
                <Input
                  label="Password"
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChangeText={(v) => updateField("password", v)}
                  secureTextEntry
                  textContentType="newPassword"
                  autoComplete="new-password"
                  error={errors.password}
                />
                <PasswordStrength password={formData.password} />
              </View>
            </>
          )}

          {currentStep === 2 && (
            <>
              <Input
                label="Full name"
                placeholder="Enter your full name"
                value={formData.full_name}
                onChangeText={(v) => updateField("full_name", v)}
                autoCapitalize="words"
                error={errors.full_name}
              />
              <View style={styles.field}>
                <Text variant="label">Sex</Text>
                <SegmentedControl
                  options={SEX_OPTIONS}
                  value={formData.sex}
                  onChange={(v) => updateField("sex", v)}
                />
                {errors.sex && (
                  <Text
                    variant="caption"
                    weight="semibold"
                    color="terracottaText"
                    accessibilityLiveRegion="polite"
                  >
                    {errors.sex}
                  </Text>
                )}
              </View>
              <Input
                label="Date of birth"
                placeholder="YYYY-MM-DD"
                value={formData.date_of_birth}
                onChangeText={(v) => updateField("date_of_birth", v)}
                keyboardType="numbers-and-punctuation"
                helper="For example 1990-04-27"
                error={errors.date_of_birth}
              />
              <DropdownSelect
                label="Marital status"
                value={formData.marital_status}
                options={MARITAL_OPTIONS}
                onSelect={(v) => updateField("marital_status", v)}
                placeholder="Select"
                error={errors.marital_status}
              />
              <Input
                label="Phone number"
                placeholder="+234 801 234 5678"
                value={formData.phone}
                onChangeText={(v) => updateField("phone", v)}
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                error={errors.phone}
              />
              <Input
                label="WhatsApp number (optional)"
                placeholder="+234 801 234 5678"
                value={formData.whatsapp_number}
                onChangeText={(v) => updateField("whatsapp_number", v)}
                keyboardType="phone-pad"
                helper="Leave blank if it is the same as your phone number"
              />
              <Input
                label="Address"
                placeholder="Enter your full address"
                value={formData.address}
                onChangeText={(v) => updateField("address", v)}
                autoCapitalize="sentences"
                multiline
                numberOfLines={3}
                error={errors.address}
              />
              <Input
                label="ID card number"
                placeholder="NIN, voter’s card or driver’s licence"
                value={formData.id_card_number}
                onChangeText={(v) => updateField("id_card_number", v)}
                autoCapitalize="characters"
                error={errors.id_card_number}
              />
              <Input
                label="Next of kin"
                placeholder="Name – phone number"
                value={formData.next_of_kin}
                onChangeText={(v) => updateField("next_of_kin", v)}
                autoCapitalize="words"
                helper="We call this person in an emergency"
                error={errors.next_of_kin}
              />
            </>
          )}

          {currentStep === 3 && (
            <>
              <Input
                label="Place of work"
                placeholder="Employer or business name"
                value={formData.place_of_work}
                onChangeText={(v) => updateField("place_of_work", v)}
                autoCapitalize="words"
                error={errors.place_of_work}
              />
              <Input
                label="Type of business"
                placeholder="Trading, teaching, tailoring…"
                value={formData.type_of_business}
                onChangeText={(v) => updateField("type_of_business", v)}
                autoCapitalize="sentences"
                error={errors.type_of_business}
              />
              <Input
                label="Who referred you? (optional)"
                placeholder="Name of the member who introduced you"
                value={formData.referred_by}
                onChangeText={(v) => updateField("referred_by", v)}
                autoCapitalize="words"
                helper="Leave blank if nobody referred you"
              />
            </>
          )}

          {currentStep === 4 && (
            <>
              <DropdownSelect
                label="Bank"
                value={formData.bank_code}
                options={BANK_OPTIONS}
                onSelect={(v) => {
                  updateField("bank_code", v);
                  const bank = NIGERIAN_BANKS.find((b) => b.value === v);
                  if (bank) updateField("bank_name", bank.label);
                }}
                placeholder="Choose your bank"
                error={errors.bank_code}
              />
              <Input
                label="Account number"
                placeholder="1234567890"
                value={formData.bank_account}
                onChangeText={(v) => updateField("bank_account", v)}
                keyboardType="numeric"
                error={errors.bank_account}
              />
              <Input
                label="Monthly subscription"
                placeholder={String(minSub)}
                value={formData.monthly_subscription}
                onChangeText={(v) => updateField("monthly_subscription", v)}
                keyboardType="numeric"
                helper={`Between ${formatMoney(minSub)} and ${formatMoney(maxSub)} per month`}
                error={errors.monthly_subscription}
              />
              <Notice message="We need your bank details to pay your dividends and withdrawals." />
            </>
          )}

          {currentStep === 5 && (
            <>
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
              <SignaturePad
                label="Signature"
                value={formData.signature || null}
                onChange={(sig) => updateField("signature", sig ?? "")}
                helper="Your signature completes the membership form, exactly as it would on paper."
                error={errors.signature}
                onBegin={handleBeginSigning}
                onEnd={handleEndSigning}
              />
            </>
          )}

          {currentStep === 6 && (
            <>
              <DetailRows
                title="Your details"
                action={{ label: "Edit", onPress: () => goToStep(1) }}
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
                  <FeeRow label="Registration fee" amount={registrationFee} />
                  <FeeRow label="Social fee" amount={socialFee} />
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
      </Screen>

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

const FeeRow: React.FC<{ label: string; amount: number }> = ({ label, amount }) => (
  <View style={styles.feeRow}>
    <Text variant="body" color="onNightMuted" style={styles.feeLabel}>
      {label}
    </Text>
    <Text variant="body" color="onNight">
      {formatMoney(amount)}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  content: { paddingTop: spacing[2] },
  fields: { gap: spacing[4] },
  field: { gap: spacing[2] },
  photo: { alignItems: "center", gap: spacing[3], paddingHorizontal: spacing[4] },
  fees: { padding: 18, gap: 10 },
  feeRow: { flexDirection: "row", alignItems: "baseline", gap: spacing[3] },
  feeLabel: { flex: 1 },
  rule: { height: 1, marginVertical: spacing[1], opacity: 0.25 },
  buttons: { flexDirection: "row", gap: 10 },
  back: { flex: 1 },
  next: { flex: 2 },
  spacer: { flex: 1 },
  signIn: { minHeight: 44, justifyContent: "center" },
});
