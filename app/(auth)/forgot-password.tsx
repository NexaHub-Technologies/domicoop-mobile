import React, { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { spacing } from "@/constants/theme";
import { MotifTile } from "@/components/features/app";
import { FormScreen, Input } from "@/components/ui";
import { auth } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? "");
  const [error, setError] = useState<string | undefined>();
  const trimmedEmail = email.trim();

  const handleSendResetCode = async () => {
    setError(undefined);
    try {
      await auth.requestPasswordReset(trimmedEmail);
    } catch (err) {
      // Only a network failure stops here. Any server answer (including
      // errors) moves on, so this screen never reveals who is registered.
      if (err instanceof ApiError && err.status === 0) {
        setError(err.message);
        return;
      }
    }
    router.push({ pathname: "/reset-password", params: { email: trimmedEmail } });
  };

  return (
    <FormScreen
      auth
      lead={<MotifTile icon="lock" />}
      heading="Forgot password?"
      subtitle="Enter your email and we’ll send you a 6-digit reset code."
      contentStyle={{ paddingTop: spacing[6] }}
      submitTitle="Send reset code"
      submitDisabled={!trimmedEmail}
      onSubmit={handleSendResetCode}
      bottomLink={{
        prompt: "Remembered it?",
        action: "Back to sign in",
        onPress: () => router.push("/sign-in"),
      }}
    >
      <Input
        label="Email address"
        placeholder="name@email.com"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (error) setError(undefined);
        }}
        keyboardType="email-address"
        textContentType="username"
        autoComplete="email"
        error={error}
      />
    </FormScreen>
  );
}
