import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { HeroSection } from "@/components/auth/HeroSection";
import { BackButton } from "@/components/auth/BackButton";
import { SecurityBadge } from "@/components/auth/SecurityBadge";
import { FormCard } from "@/components/auth/FormCard";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { KeyboardAwareWrapper } from "@/components/auth/KeyboardAwareWrapper";
import { useTheme } from "@/contexts/ThemeContext";
import type { lightColors } from "@/contexts/ThemeContext";
import { auth } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http";
import { theme } from "@/styles/theme";
import { font } from "@/constants/theme";

const CODE_LENGTH = 6;

const WRONG_CODE_MESSAGE =
  "That code is wrong or has expired. Check it, or send a new code.";
const TOO_MANY_ATTEMPTS_MESSAGE = "Too many wrong codes. Send a new code to try again.";

/** Maps the server's plain-text 400s to member-facing copy. */
const describeResetError = (err: unknown): string => {
  if (err instanceof ApiError) {
    if (err.status === 400) {
      if (err.message === "Invalid OTP") return WRONG_CODE_MESSAGE;
      if (err.message === "Too many attempts") return TOO_MANY_ATTEMPTS_MESSAGE;
    }
    return err.message;
  }
  return "Something went wrong. Please try again.";
};

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);
  const params = useLocalSearchParams<{ email?: string }>();
  const email = params.email ?? "";
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [notice, setNotice] = useState<string | undefined>(undefined);

  const passwordsMatch = newPassword === confirmPassword && newPassword !== "";
  const codeComplete = code.length === CODE_LENGTH;
  const canSubmit =
    !!email && codeComplete && passwordsMatch && newPassword.length >= 8 && !isSubmitting;

  const handleCodeChange = (text: string) => {
    setCode(text.replace(/\D/g, "").slice(0, CODE_LENGTH));
    if (error) setError(undefined);
  };

  const handleUpdatePassword = async () => {
    setError(undefined);
    setNotice(undefined);
    setIsSubmitting(true);
    try {
      await auth.confirmPasswordReset(email, code, newPassword);
      router.replace({
        pathname: "/sign-in",
        params: { email, notice: "password-set" },
      });
    } catch (err) {
      setError(describeResetError(err));
      // A wrong or dead code can't be retried as-is; clear it for the next one.
      if (err instanceof ApiError && err.status === 400) setCode("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendNewCode = async () => {
    setError(undefined);
    setNotice(undefined);
    setIsResending(true);
    try {
      await auth.requestPasswordReset(email);
      setCode("");
      setNotice("A new code is on its way. Check your spam folder if you don't see it.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't send a new code.");
    } finally {
      setIsResending(false);
    }
  };

  const handleSignIn = () => {
    router.push({ pathname: "/sign-in", params: { email } });
  };

  return (
    <View style={styles.container}>
      <View style={[styles.backButtonContainer, { top: insets.top + theme.spacing.lg }]}>
        <BackButton onPress={() => router.back()} />
      </View>

      <SecurityBadge
        style={[styles.securityBadge, { top: insets.top + theme.spacing.lg }]}
      />

      <KeyboardAwareWrapper style={styles.wrapper}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <HeroSection
            title="Reset Password"
            subtitle="Enter the code we emailed you and choose a new password"
            showLogo={false}
            height={260}
            imageSource={require("../../assets/images/auth/hero-password.jpg")}
          />

          <View style={styles.content}>
            <FormCard overlap>
              <Input
                label="Email Address"
                value={email}
                onChangeText={() => {}}
                editable={false}
              />

              <View>
                <Input
                  label="Reset Code"
                  placeholder="6-digit code"
                  value={code}
                  onChangeText={handleCodeChange}
                  keyboardType="number-pad"
                  textContentType="oneTimeCode"
                  autoComplete="one-time-code"
                  maxLength={CODE_LENGTH}
                  error={error}
                />
                <Text style={styles.requirementsText}>
                  The code expires in 5 minutes. Check your spam folder if you
                  don&apos;t see the email.
                </Text>
                <TouchableOpacity
                  onPress={handleSendNewCode}
                  disabled={isResending}
                  style={styles.resendLink}
                >
                  <Text style={styles.signInLinkText}>
                    {isResending ? "Sending…" : "Send a new code"}
                  </Text>
                </TouchableOpacity>
                {notice && <Text style={styles.noticeText}>{notice}</Text>}
              </View>

              <View>
                <Input
                  label="New Password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                />
                <PasswordStrength password={newPassword} />
                <Text style={styles.requirementsText}>
                  Use 8+ characters with a mix of letters, numbers & symbols.
                </Text>
              </View>

              <Input
                label="Confirm Password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                error={
                  confirmPassword && !passwordsMatch
                    ? "Passwords do not match"
                    : undefined
                }
              />

              <Button
                title="Update Password"
                onPress={handleUpdatePassword}
                variant="primary"
                size="lg"
                fullWidth
                icon="arrow-forward"
                loading={isSubmitting}
                disabled={!canSubmit}
              />

              <TouchableOpacity onPress={handleSignIn} style={styles.signInLink}>
                <Text style={styles.signInText}>
                  Remembered your password?{" "}
                  <Text style={styles.signInLinkText}>Sign In</Text>
                </Text>
              </TouchableOpacity>
            </FormCard>
          </View>
        </ScrollView>
      </KeyboardAwareWrapper>
    </View>
  );
}

const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    wrapper: {
      flex: 1,
    },
    backButtonContainer: {
      position: "absolute",
      left: theme.spacing.lg,
      zIndex: 20,
    },
    securityBadge: {
      position: "absolute",
      right: theme.spacing.lg,
      zIndex: 10,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    content: {
      paddingHorizontal: theme.spacing["2xl"],
      paddingTop: -32,
      paddingBottom: theme.spacing["3xl"],
      maxWidth: 400,
      alignSelf: "center",
      width: "100%",
    },
    strengthContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: theme.spacing.sm,
      marginLeft: theme.spacing.base,
    },
    requirementsText: {
      fontFamily: font("body", "regular"),
      fontSize: theme.typography.size.xs,
      color: colors.onSurfaceVariant,
      marginTop: theme.spacing.sm,
      marginLeft: theme.spacing.base,
    },
    signInLink: {
      alignItems: "center",
      marginTop: theme.spacing.sm,
    },
    resendLink: {
      alignSelf: "flex-start",
      marginTop: theme.spacing.md,
      marginLeft: theme.spacing.base,
      paddingVertical: theme.spacing.xs,
    },
    noticeText: {
      fontFamily: font("body", "medium"),
      fontSize: theme.typography.size.xs,
      color: colors.primaryBright,
      marginTop: theme.spacing.xs,
      marginLeft: theme.spacing.base,
    },
    signInText: {
      fontFamily: font("body", "regular"),
      fontSize: theme.typography.size.sm,
      color: colors.onSurfaceVariant,
    },
    signInLinkText: {
      color: colors.primaryBright,
      fontFamily: font("body", "bold"),
    },
  });
