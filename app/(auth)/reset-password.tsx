import React, { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { sharedStyles as S } from "@/constants/theme";
import {
  CodeInput,
  FormScreen,
  Input,
  Notice,
  PasswordStrength,
  Text,
  TextLink,
} from "@/components/ui";
import { auth } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http";

const CODE_LENGTH = 6;

const describeResetError = (err: unknown): string => {
  if (err instanceof ApiError) {
    if (err.status === 400) {
      if (err.message === "Invalid OTP")
        return "That code is wrong or has expired. Check it, or send a new code.";
      if (err.message === "Too many attempts")
        return "Too many wrong codes. Send a new code to try again.";
    }
    return err.message;
  }
  return "Something went wrong. Please try again.";
};

export default function ResetPasswordScreen() {
  const router = useRouter();
  const email = useLocalSearchParams<{ email?: string }>().email ?? "";
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();

  const passwordsMatch = newPassword === confirmPassword && newPassword !== "";
  const canSubmit =
    !!email && code.length === CODE_LENGTH && passwordsMatch && newPassword.length >= 8;

  const handleUpdatePassword = async () => {
    setError(undefined);
    setNotice(undefined);
    try {
      await auth.confirmPasswordReset(email, code, newPassword);
      router.replace({ pathname: "/sign-in", params: { email, notice: "password-set" } });
    } catch (err) {
      setError(describeResetError(err));
      if (err instanceof ApiError && err.status === 400) setCode("");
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

  return (
    <FormScreen
      auth
      heading="Reset password"
      subtitle={
        <>
          Enter the code we emailed to{" "}
          <Text variant="bodyLg" weight="semibold">
            {email || "you"}
          </Text>{" "}
          and choose a new password.
        </>
      }
      submitTitle="Update password"
      submitDisabled={!canSubmit}
      onSubmit={handleUpdatePassword}
      bottomLink={{
        prompt: "Remembered it?",
        action: "Back to sign in",
        onPress: () => router.push({ pathname: "/sign-in", params: { email } }),
      }}
    >
      <View style={S.gap2}>
        <CodeInput
          label="Reset code"
          value={code}
          onChangeText={(text) => {
            setCode(text.replace(/\D/g, "").slice(0, CODE_LENGTH));
            if (error) setError(undefined);
          }}
          length={CODE_LENGTH}
          error={error}
        />
        <View style={S.rowBetween}>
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

      <View style={S.gap2}>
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
    </FormScreen>
  );
}
