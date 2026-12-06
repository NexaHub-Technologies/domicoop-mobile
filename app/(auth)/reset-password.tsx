import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { spacing } from "@/constants/theme";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { Notice } from "@/components/common/Notice";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TextLink } from "@/components/common/TextLink";
import { TopBar } from "@/components/common/TopBar";
import { CodeInput } from "@/components/forms/CodeInput";
import { auth } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http";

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
    <Screen
      keyboard
      header={<TopBar title="" onBack={() => router.back()} />}
      contentStyle={styles.content}
    >
      <AuthHeading title="Reset password">
        Enter the code we emailed to{" "}
        <Text variant="bodyLg" weight="semibold">
          {email || "you"}
        </Text>{" "}
        and choose a new password.
      </AuthHeading>

      <View style={styles.code}>
        <CodeInput
          label="Reset code"
          value={code}
          onChangeText={handleCodeChange}
          length={CODE_LENGTH}
          error={error}
        />
        <View style={styles.resend}>
          <Text variant="label" weight="regular" color="muted">
            Expires in 5 minutes
          </Text>
          <TextLink
            title={isResending ? "Sending…" : "Send a new code"}
            variant="label"
            onPress={handleSendNewCode}
            disabled={isResending}
          />
        </View>
        <Notice
          tone={notice ? "success" : "info"}
          message={notice ?? "Can’t find the email? Check your spam folder."}
        />
      </View>

      <View style={styles.field}>
        <Input
          label="New password"
          placeholder="Enter new password"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          textContentType="newPassword"
          autoComplete="new-password"
          helper="Use 8+ characters with a mix of letters, numbers & symbols."
        />
        <PasswordStrength password={newPassword} />
      </View>
      <Input
        label="Confirm password"
        placeholder="Re-enter new password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        textContentType="newPassword"
        autoComplete="new-password"
        error={confirmPassword && !passwordsMatch ? "Passwords do not match" : undefined}
      />

      <View style={styles.spacer} />
      <Button
        title="Update password"
        onPress={handleUpdatePassword}
        loading={isSubmitting}
        disabled={!canSubmit}
        fullWidth
      />
      <Pressable accessibilityRole="button" onPress={handleSignIn} style={styles.link}>
        <Text variant="body" color="muted" align="center">
          Remembered it?{" "}
          <Text variant="body" weight="bold" color="primaryText">
            Back to sign in
          </Text>
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing[6], paddingTop: spacing[4], gap: spacing[5] },
  code: { gap: spacing[2] },
  resend: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  field: { gap: spacing[2] },
  spacer: { flex: 1 },
  link: { minHeight: 44, justifyContent: "center" },
});
