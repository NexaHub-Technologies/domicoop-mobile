import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { spacing } from "@/constants/theme";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { MotifTile } from "@/components/auth/MotifTile";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { auth } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const trimmedEmail = email.trim();

  const handleSendResetCode = async () => {
    setError(undefined);
    setIsLoading(true);
    try {
      await auth.requestPasswordReset(trimmedEmail);
    } catch (err) {
      // Only a network failure stops here. Any server answer (including
      // errors) moves on, so this screen never reveals who is registered.
      if (err instanceof ApiError && err.status === 0) {
        setError(err.message);
        return;
      }
    } finally {
      setIsLoading(false);
    }
    router.push({ pathname: "/reset-password", params: { email: trimmedEmail } });
  };

  const handleSignIn = () => {
    router.push("/sign-in");
  };

  return (
    <Screen
      keyboard
      header={<TopBar title="" onBack={() => router.back()} />}
      contentStyle={styles.content}
    >
      <MotifTile icon="lock" />
      <AuthHeading title="Forgot password?">
        Enter your email and we’ll send you a 6-digit reset code.
      </AuthHeading>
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
      <Button
        title="Send reset code"
        onPress={handleSendResetCode}
        loading={isLoading}
        disabled={!trimmedEmail}
        fullWidth
      />
      <View style={styles.spacer} />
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
  content: { paddingHorizontal: spacing[6], paddingTop: spacing[6], gap: spacing[5] },
  spacer: { flex: 1 },
  link: { minHeight: 44, justifyContent: "center" },
});
