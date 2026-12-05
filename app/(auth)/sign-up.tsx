import React, { useState, useCallback, useEffect, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { ScrollViewInstance } from "react-native";
import { setScrollViewNativeProps } from "@/utils/scrollViewNativeProps";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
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

// Nigerian Banks with their codes
const NIGERIAN_BANKS = [
  { value: "044", label: "Access Bank (044)" },
  { value: "023", label: "Citibank Nigeria (023)" },
  { value: "050", label: "Ecobank Nigeria (050)" },
  { value: "070", label: "Fidelity Bank (070)" },
  { value: "011", label: "First Bank of Nigeria (011)" },
  { value: "214", label: "First City Monument Bank (214)" },
  { value: "058", label: "Guaranty Trust Bank (058)" },
  { value: "030", label: "Heritage Bank (030)" },
  { value: "301", label: "Jaiz Bank (301)" },
  { value: "082", label: "Keystone Bank (082)" },
  { value: "076", label: "Polaris Bank (076)" },
  { value: "039", label: "Stanbic IBTC Bank (039)" },
  { value: "232", label: "Sterling Bank (232)" },
  { value: "032", label: "Union Bank of Nigeria (032)" },
  { value: "033", label: "United Bank for Africa (033)" },
  { value: "215", label: "Unity Bank (215)" },
  { value: "035", label: "Wema Bank (035)" },
  { value: "057", label: "Zenith Bank (057)" },
  { value: "559", label: "Coronation Merchant Bank (559)" },
  { value: "502", label: "Providus Bank (502)" },
  { value: "526", label: "Parallex Bank (526)" },
  { value: "503", label: "SunTrust Bank (503)" },
  { value: "221", label: "Stanbic IBTC Bank (221)" },
  { value: "101", label: "ProvidusBank (101)" },
];

const SEX_OPTIONS = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
];

const MARITAL_STATUS_OPTIONS = [
  { value: "Single", label: "Single" },
  { value: "Married", label: "Married" },
  { value: "Divorced", label: "Divorced" },
  { value: "Widowed", label: "Widowed" },
];

const TOTAL_STEPS = 6;

/**
 * Fallback fee figures, used only while the window is still loading so the
 * review step never flashes ₦0. The window the server returns is authoritative
 * — it is also what the payment is verified against, so these must never be
 * used to build the actual charge.
 */
const FALLBACK_REGISTRATION_FEE = 20000;
const FALLBACK_SOCIAL_FEE = 1000;

export default function SignUpScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const { isOpen, window: win, isLoading: windowLoading } = useRegistrationWindow();
  const { pay } = usePaystackPayment();

  // Form state
  const [currentStep, setCurrentStep] = useState<SignUpStep>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  // A payment that went through, kept so that trying again after an error
  // sends the form again instead of charging a second time.
  const [paid, setPaid] = useState<{ email: string; reference: string } | null>(null);

  // Lock ScrollView while signing so the signature box stays firmly in place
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

  // Each step starts at its first field.
  useEffect(() => {
    setScrollEnabled(true);
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
  }, [currentStep]);

  const [formData, setFormData] = useState<SignUpData>({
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
  });

  const registrationFee = win?.registration_fee ?? FALLBACK_REGISTRATION_FEE;
  const socialFee = win?.social_fee ?? FALLBACK_SOCIAL_FEE;
  const totalDue = win?.total_due ?? registrationFee + socialFee;
  const minSubscription = win?.min_monthly_subscription ?? 5000;
  const maxSubscription = win?.max_monthly_subscription ?? 50000;

  // The window can close while the form is being filled in. Bounce rather than
  // let someone reach a checkout the server will refuse.
  useEffect(() => {
    if (!windowLoading && !isOpen) {
      router.replace("/registration-closed");
    }
  }, [windowLoading, isOpen, router]);

  // Update form field
  const updateField = useCallback(
    (field: keyof SignUpData, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      // Clear error when user starts typing
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [errors],
  );

  // Validation functions for each step
  const validateStep1 = (): boolean => {
    const newErrors: SignUpErrors = {};

    if (!formData.email || !formData.email.includes("@")) {
      newErrors.email = "Valid email is required";
    }
    if (!formData.password || formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: SignUpErrors = {};

    if (!formData.full_name || formData.full_name.length < 2) {
      newErrors.full_name = "Full name must be at least 2 characters";
    }
    if (!formData.sex) {
      newErrors.sex = "Please select an option";
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(formData.date_of_birth)) {
      newErrors.date_of_birth = "Use the format YYYY-MM-DD";
    } else if (Number.isNaN(Date.parse(formData.date_of_birth))) {
      newErrors.date_of_birth = "That is not a real date";
    }
    if (!formData.marital_status) {
      newErrors.marital_status = "Please select an option";
    }
    if (!formData.phone || formData.phone.length < 10) {
      newErrors.phone = "Valid phone number is required";
    }
    if (!formData.address || formData.address.length < 5) {
      newErrors.address = "Address is required";
    }
    if (!formData.id_card_number || formData.id_card_number.length < 4) {
      newErrors.id_card_number = "ID card number is required";
    }
    if (!formData.next_of_kin || formData.next_of_kin.length < 2) {
      newErrors.next_of_kin = "Next of kin is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const newErrors: SignUpErrors = {};

    if (!formData.place_of_work || formData.place_of_work.length < 2) {
      newErrors.place_of_work = "Place of work is required";
    }
    if (!formData.type_of_business || formData.type_of_business.length < 2) {
      newErrors.type_of_business = "Type of business is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep4 = (): boolean => {
    const newErrors: SignUpErrors = {};

    if (!formData.bank_name || formData.bank_name.length < 2) {
      newErrors.bank_name = "Bank name is required";
    }
    if (!formData.bank_account || formData.bank_account.length < 10) {
      newErrors.bank_account = "Valid account number is required";
    }
    if (!formData.bank_code) {
      newErrors.bank_code = "Please select a bank";
    }

    const subscription = Number(formData.monthly_subscription);
    if (!formData.monthly_subscription || !Number.isFinite(subscription)) {
      newErrors.monthly_subscription = "Enter your monthly subscription";
    } else if (subscription < minSubscription || subscription > maxSubscription) {
      newErrors.monthly_subscription = `Must be between ${formatMoney(minSubscription)} and ${formatMoney(maxSubscription)}`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep5 = (): boolean => {
    const newErrors: SignUpErrors = {};

    // The paper form is not valid unsigned, so neither is this one. The photo
    // above it stays optional.
    if (!formData.signature) {
      newErrors.signature = "Please sign to continue";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle next step
  const handleNext = () => {
    let isValid = false;

    switch (currentStep) {
      case 1:
        isValid = validateStep1();
        break;
      case 2:
        isValid = validateStep2();
        break;
      case 3:
        isValid = validateStep3();
        break;
      case 4:
        isValid = validateStep4();
        break;
      case 5:
        isValid = validateStep5();
        break;
      case 6:
        isValid = true;
        break;
    }

    if (isValid && currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => (prev + 1) as SignUpStep);
    }
  };

  // Handle previous step
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as SignUpStep);
    } else {
      router.back();
    }
  };

  /**
   * Turn the completed form into a membership.
   *
   * Payment comes first and the account second, deliberately: the server will
   * not create an account without a Paystack reference it can verify itself,
   * so there is no window in which an unpaid account exists. The cost of that
   * ordering is the reverse case — a charge that succeeds while the
   * application fails — which is why the error below surfaces the reference
   * rather than a generic failure. It is what support reconciles against.
   */
  const submitApplication = async (paymentReference: string) => {
    try {
      await registration.apply({
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
        sex: formData.sex,
        date_of_birth: formData.date_of_birth,
        phone: formData.phone,
        whatsapp_number: formData.whatsapp_number || undefined,
        marital_status: formData.marital_status,
        address: formData.address,
        id_card_number: formData.id_card_number,
        next_of_kin: formData.next_of_kin,
        place_of_work: formData.place_of_work,
        type_of_business: formData.type_of_business,
        bank_name: formData.bank_name,
        bank_account: formData.bank_account,
        bank_code: formData.bank_code,
        referred_by: formData.referred_by || undefined,
        monthly_subscription: Number(formData.monthly_subscription),
        avatar_url: formData.avatar_url || undefined,
        signature: formData.signature || undefined,
        payment_reference: paymentReference,
      });

      // Accounts are usable immediately (approval gates features, not sign-in),
      // so log the new member straight in to establish a session.
      await auth.login(formData.email, formData.password);
      setShowSuccessModal(true);
    } catch (error) {
      const message =
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Registration failed. Please try again.";
      setErrors({
        general: `${message}\n\nYour payment went through. You can try again and you will not be charged twice. Your payment reference is ${paymentReference} — quote it if you need to contact support.`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle form submission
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
      // Also runs the free rejections. Without them, an email that is already
      // registered would be discovered only after the fee had changed hands.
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

  // Handle success modal close
  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    router.replace("/(tabs)");
  };

  // Handle image selection
  const handleImageSelect = (imageUri: string) => {
    updateField("avatar_url", imageUri);
  };

  // Title of the current step
  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return "Create your account";
      case 2:
        return "Personal information";
      case 3:
        return "Work & business";
      case 4:
        return "Bank & subscription";
      case 5:
        return "Photo & signature";
      case 6:
        return "Review & pay";
      default:
        return "";
    }
  };

  const getStepSubtitle = () => {
    switch (currentStep) {
      case 1:
        return "Enter your email and create a password.";
      case 2:
        return "Tell us a bit about yourself.";
      case 3:
        return "What you do, and who referred you.";
      case 4:
        return "Bank details and your monthly subscription.";
      case 5:
        return "Add a photo and sign your application.";
      case 6:
        return "Check your details and pay the registration fee.";
      default:
        return "";
    }
  };

  // Step 1: Account
  const renderStep1 = () => (
    <>
      <Input
        label="Email address"
        placeholder="your@email.com"
        value={formData.email}
        onChangeText={(text) => updateField("email", text)}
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
          onChangeText={(text) => updateField("password", text)}
          secureTextEntry
          textContentType="newPassword"
          autoComplete="new-password"
          error={errors.password}
        />
        <PasswordStrength password={formData.password} />
      </View>
    </>
  );

  // Step 2: Personal information
  const renderStep2 = () => (
    <>
      <Input
        label="Full name"
        placeholder="Enter your full name"
        value={formData.full_name}
        onChangeText={(text) => updateField("full_name", text)}
        autoCapitalize="words"
        error={errors.full_name}
      />
      <View style={styles.field}>
        <Text variant="label">Sex</Text>
        <SegmentedControl
          options={SEX_OPTIONS}
          value={formData.sex}
          onChange={(value) => updateField("sex", value)}
        />
        {errors.sex && <FieldError message={errors.sex} />}
      </View>
      <Input
        label="Date of birth"
        placeholder="YYYY-MM-DD"
        value={formData.date_of_birth}
        onChangeText={(text) => updateField("date_of_birth", text)}
        keyboardType="numbers-and-punctuation"
        helper="For example 1990-04-27"
        error={errors.date_of_birth}
      />
      <DropdownSelect
        label="Marital status"
        value={formData.marital_status}
        options={MARITAL_STATUS_OPTIONS}
        onSelect={(value) => updateField("marital_status", value)}
        placeholder="Select"
        error={errors.marital_status}
      />
      <Input
        label="Phone number"
        placeholder="+234 801 234 5678"
        value={formData.phone}
        onChangeText={(text) => updateField("phone", text)}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        error={errors.phone}
      />
      <Input
        label="WhatsApp number (optional)"
        placeholder="+234 801 234 5678"
        value={formData.whatsapp_number}
        onChangeText={(text) => updateField("whatsapp_number", text)}
        keyboardType="phone-pad"
        helper="Leave blank if it is the same as your phone number"
      />
      <Input
        label="Address"
        placeholder="Enter your full address"
        value={formData.address}
        onChangeText={(text) => updateField("address", text)}
        autoCapitalize="sentences"
        multiline
        numberOfLines={3}
        error={errors.address}
      />
      <Input
        label="ID card number"
        placeholder="NIN, voter’s card or driver’s licence"
        value={formData.id_card_number}
        onChangeText={(text) => updateField("id_card_number", text)}
        autoCapitalize="characters"
        error={errors.id_card_number}
      />
      <Input
        label="Next of kin"
        placeholder="Name – phone number"
        value={formData.next_of_kin}
        onChangeText={(text) => updateField("next_of_kin", text)}
        autoCapitalize="words"
        helper="We call this person in an emergency"
        error={errors.next_of_kin}
      />
    </>
  );

  // Step 3: Work & business
  const renderStep3 = () => (
    <>
      <Input
        label="Place of work"
        placeholder="Employer or business name"
        value={formData.place_of_work}
        onChangeText={(text) => updateField("place_of_work", text)}
        autoCapitalize="words"
        error={errors.place_of_work}
      />
      <Input
        label="Type of business"
        placeholder="Trading, teaching, tailoring…"
        value={formData.type_of_business}
        onChangeText={(text) => updateField("type_of_business", text)}
        autoCapitalize="sentences"
        error={errors.type_of_business}
      />
      <Input
        label="Who referred you? (optional)"
        placeholder="Name of the member who introduced you"
        value={formData.referred_by}
        onChangeText={(text) => updateField("referred_by", text)}
        autoCapitalize="words"
        helper="Leave blank if nobody referred you"
      />
    </>
  );

  // Step 4: Bank details & subscription
  const renderStep4 = () => (
    <>
      <DropdownSelect
        label="Bank"
        value={formData.bank_code}
        options={NIGERIAN_BANKS}
        onSelect={(value) => {
          updateField("bank_code", value);
          // Auto-fill bank name based on selection
          const selectedBank = NIGERIAN_BANKS.find((b) => b.value === value);
          if (selectedBank) {
            const bankName = selectedBank.label.split(" (")[0];
            updateField("bank_name", bankName);
          }
        }}
        placeholder="Choose your bank"
        error={errors.bank_code}
      />
      <Input
        label="Account number"
        placeholder="1234567890"
        value={formData.bank_account}
        onChangeText={(text) => updateField("bank_account", text)}
        keyboardType="numeric"
        error={errors.bank_account}
      />
      <Input
        label="Monthly subscription"
        placeholder={String(minSubscription)}
        value={formData.monthly_subscription}
        onChangeText={(text) => updateField("monthly_subscription", text)}
        keyboardType="numeric"
        helper={`Between ${formatMoney(minSubscription)} and ${formatMoney(maxSubscription)} per month`}
        error={errors.monthly_subscription}
      />
      <Notice message="We need your bank details to pay your dividends and withdrawals." />
    </>
  );

  // Step 5: Profile photo & signature
  const renderStep5 = () => (
    <>
      <View style={styles.photo}>
        <ProfileImagePicker
          image={formData.avatar_url || null}
          name={formData.full_name || "New User"}
          onImageSelect={handleImageSelect}
        />
        <Text variant="label" weight="regular" color="muted" align="center">
          Tap the camera to add a photo. It is optional, but it helps officers know who you are.
        </Text>
      </View>
      <SignaturePad
        label="Signature"
        value={formData.signature || null}
        onChange={(signature) => updateField("signature", signature ?? "")}
        helper="Your signature completes the membership form, exactly as it would on paper."
        error={errors.signature}
        onBegin={handleBeginSigning}
        onEnd={handleEndSigning}
      />
    </>
  );

  // Step 6: Review & pay
  const renderStep6 = () => (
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

      {/* The footer of the paper MEM form, made explicit rather than implied. */}
      <CheckRow
        label="I understand that non-payment of my subscription for three consecutive months results in automatic withdrawal from the cooperative, and that the registration fee is non-refundable."
        checked={acceptedTerms}
        onChange={(checked) => {
          setAcceptedTerms(checked);
          if (errors.terms) setErrors((prev) => ({ ...prev, terms: undefined }));
        }}
        error={errors.terms}
      />

      {errors.general && <Notice tone="danger" message={errors.general} />}
    </>
  );

  // Render current step content
  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      case 5:
        return renderStep5();
      case 6:
        return renderStep6();
      default:
        return null;
    }
  };

  const footer =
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
    );

  return (
    <>
      <Screen
        keyboard
        scrollRef={scrollViewRef}
        scrollEnabled={scrollEnabled}
        header={<TopBar title="Become a member" onBack={handleBack} />}
        footer={footer}
        contentStyle={styles.content}
      >
        <FormHeading
          title={getStepTitle()}
          subtitle={getStepSubtitle()}
          step={{ current: currentStep, total: TOTAL_STEPS }}
        />
        <View style={styles.fields}>{renderCurrentStep()}</View>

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
        onClose={handleSuccessModalClose}
        icon="check-circle"
        title="Welcome to DOMICOOP!"
        message="Your application and registration fee have been received. Your membership is pending approval — an officer will review it shortly."
        primaryButtonText="Go to my passbook"
        onPrimaryPress={handleSuccessModalClose}
        showCloseButton={false}
      />
    </>
  );
}

const FieldError: React.FC<{ message: string }> = ({ message }) => (
  <Text variant="caption" weight="semibold" color="terracottaText" accessibilityLiveRegion="polite">
    {message}
  </Text>
);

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
