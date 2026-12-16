import React, { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { lightColors, sharedStyles as S, spacing } from "@/constants/theme";
import {
  FormScreen,
  IconButton,
  InfoModal,
  Input,
  KenteStripe,
  Notice,
  TextLink,
} from "@/components/ui";
import { auth } from "@/lib/api/auth.api";

const isEmailUnverified = (msg: string) => {
  const lower = msg.toLowerCase();
  return (
    lower.includes("email") &&
    (lower.includes("not verified") || lower.includes("verify") || lower.includes("confirmed"))
  );
};

export default function SignInScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ email?: string; notice?: string }>();
  const [email, setEmail] = useState(params.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>(
    params.notice === "password-set" ? "Password set. Sign in with your new password." : undefined,
  );
  const [showUnverifiedModal, setShowUnverifiedModal] = useState(false);

  const handleSignIn = async () => {
    setError(undefined);
    setNotice(undefined);
    try {
      await auth.login(email, password);
      router.replace("/(tabs)");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed. Please try again.";
      if (isEmailUnverified(msg)) setShowUnverifiedModal(true);
      else setError(msg);
    }
  };

  const handleForgotPassword = () =>
    router.push({ pathname: "/forgot-password", params: { email: email.trim() } });

  return (
    <>
      <FormScreen
        auth
        header={<KenteStripe />}
        lead={
          <View style={{ gap: spacing[6] }}>
            <IconButton
              icon="chevron-left"
              label="Back"
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))}
            />
            <View style={[S.center, S.pill, styles.logo, { borderColor: colors.line }]}>
              <Image
                source={require("@/assets/images/logos/domicoop_logo.png")}
                style={styles.logoImage}
                resizeMode="contain"
                accessibilityLabel="DOMICOOP"
              />
            </View>
          </View>
        }
        heading="Welcome back"
        subtitle="Sign in to your DOMICOOP passbook."
        submitTitle="Sign in"
        onSubmit={handleSignIn}
        afterSubmit={
          <Notice
            tone="warm"
            icon="key"
            title="First time on the new app?"
            message="Set your password with a code sent to your email."
            onPress={handleForgotPassword}
          />
        }
        bottomLink={{
          prompt: "Not a member yet?",
          action: "Create an account",
          onPress: () => router.push("/sign-up"),
        }}
      >
        <View style={S.gap4}>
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
        </View>
      </FormScreen>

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
  logo: {
    width: 64,
    height: 64,
    borderWidth: 1,
    // Light in both themes, as the letters in the mark are black.
    backgroundColor: lightColors.surface,
  },
  logoImage: { width: 52, height: 52 },
  forgot: { alignSelf: "flex-end", minHeight: 32 },
});
