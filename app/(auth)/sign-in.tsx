import React, { useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { lightColors, radius, spacing } from "@/constants/theme";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { Button } from "@/components/common/Button";
import { IconButton } from "@/components/common/IconButton";
import { Input } from "@/components/common/Input";
import { KenteStripe } from "@/components/common/KenteStripe";
import { Notice } from "@/components/common/Notice";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TextLink } from "@/components/common/TextLink";
import { InfoModal } from "@/components/modals/InfoModal";
import { auth } from "@/lib/api/auth.api";

export default function SignInScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ email?: string; notice?: string }>();
  const [email, setEmail] = useState(params.email ?? "");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [notice, setNotice] = useState<string | undefined>(
    params.notice === "password-set"
      ? "Password set. Sign in with your new password."
      : undefined,
  );
  const [showUnverifiedModal, setShowUnverifiedModal] = useState(false);

  const isEmailUnverified = (message: string): boolean => {
    const lowerMessage = message.toLowerCase();
    return (
      lowerMessage.includes("email") &&
      (lowerMessage.includes("not verified") ||
        lowerMessage.includes("verify") ||
        lowerMessage.includes("confirmed"))
    );
  };

  const handleSignIn = async () => {
    setError(undefined);
    setNotice(undefined);
    setIsLoading(true);

    try {
      await auth.login(email, password);
      router.replace("/(tabs)");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed. Please try again.";
      if (isEmailUnverified(errorMessage)) {
        setShowUnverifiedModal(true);
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/welcome");
    }
  };

  const handleForgotPassword = () => {
    router.push({ pathname: "/forgot-password", params: { email: email.trim() } });
  };

  const handleCreateAccount = () => {
    router.push("/sign-up");
  };

  return (
    <>
      <Screen keyboard header={<KenteStripe />} contentStyle={styles.content}>
        <View style={styles.top}>
          <IconButton icon="chevron-left" label="Back" onPress={handleBack} />
          <View style={[styles.logo, { borderColor: colors.line }]}>
            <Image
              source={require("@/assets/images/logos/domicoop_logo.png")}
              style={styles.logoImage}
              resizeMode="contain"
              accessibilityLabel="DOMICOOP"
            />
          </View>
        </View>
        <AuthHeading title="Welcome back">Sign in to your DOMICOOP passbook.</AuthHeading>

        <View style={styles.form}>
          {notice && <Notice tone="success" message={notice} />}
          <Input
            label="Email address"
            placeholder="name@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            textContentType="username"
            autoComplete="email"
          />
          <Input
            label="Password"
            placeholder="Your password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (error) setError(undefined);
            }}
            secureTextEntry
            textContentType="password"
            autoComplete="current-password"
            error={error}
          />
          <TextLink title="Forgot password?" onPress={handleForgotPassword} style={styles.forgot} />
          <Button title="Sign in" onPress={handleSignIn} loading={isLoading} fullWidth />
        </View>

        <Notice
          tone="warm"
          icon="key"
          title="First time on the new app?"
          message="Set your password with a code sent to your email."
          onPress={handleForgotPassword}
        />

        <View style={styles.spacer} />
        <Pressable accessibilityRole="button" onPress={handleCreateAccount} style={styles.create}>
          <Text variant="body" color="muted" align="center">
            Not a member yet?{" "}
            <Text variant="body" weight="bold" color="primaryText">
              Create an account
            </Text>
          </Text>
        </Pressable>
      </Screen>

      <InfoModal
        visible={showUnverifiedModal}
        onClose={() => setShowUnverifiedModal(false)}
        icon="email"
        title="Email not verified"
        message="Please verify your email address before signing in. Check your inbox (and spam folder) for the verification link."
        primaryButtonText="Resend verification"
        onPrimaryPress={() => {
          setShowUnverifiedModal(false);
          router.push({ pathname: "/forgot-password", params: { email } });
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing[6], paddingTop: spacing[4], gap: spacing[5] },
  top: { gap: spacing[6] },
  logo: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    borderWidth: 1,
    // Light in both themes, as the letters in the mark are black.
    backgroundColor: lightColors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: { width: 52, height: 52 },
  form: { gap: spacing[4] },
  forgot: { alignSelf: "flex-end", minHeight: 32 },
  spacer: { flex: 1 },
  create: { minHeight: 44, justifyContent: "center" },
});
