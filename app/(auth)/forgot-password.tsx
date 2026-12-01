import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { HeroSection } from "@/components/auth/HeroSection";
import { BackButton } from "@/components/auth/BackButton";
import { SecurityBadge } from "@/components/auth/SecurityBadge";
import { FormCard } from "@/components/auth/FormCard";
import { KeyboardAwareWrapper } from "@/components/auth/KeyboardAwareWrapper";
import { useTheme } from "@/contexts/ThemeContext";
import { auth } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http";
import type { lightColors } from "@/contexts/ThemeContext";
import { theme } from "@/styles/theme";
import { font, createElevation } from "@/constants/theme";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const elevations = createElevation(colors);
  const styles = createStyles(colors, elevations);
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

  const handleJoinArchive = () => {
    router.push("/sign-up");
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
        >
          <HeroSection
            title="Forgot Password?"
            subtitle="Enter your email and we'll send you a reset code"
            showLogo={false}
            height={260}
            imageSource={require("../../assets/images/auth/hero-password.jpg")}
          />

          {/* Icon Container */}
          <View style={styles.iconContainer}>
            <View style={styles.iconWrapper}>
              <MaterialIcons name="lock" size={40} color={colors.primaryBright} />
            </View>
          </View>

          <View style={styles.content}>
            <FormCard overlap>
              <Input
                label="Email Address"
                placeholder="name@institution.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError(undefined);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                error={error}
              />

              <Button
                title="Send Reset Code"
                onPress={handleSendResetCode}
                variant="primary"
                size="lg"
                fullWidth
                icon="arrow-forward"
                loading={isLoading}
                disabled={isLoading || !trimmedEmail}
              />

              <TouchableOpacity onPress={handleSignIn} style={styles.signInLink}>
                <Text style={styles.signInText}>
                  Remember your password?{" "}
                  <Text style={styles.signInLinkText}>Sign In</Text>
                </Text>
              </TouchableOpacity>
            </FormCard>

            <View style={[styles.footer, { paddingBottom: insets.bottom }]}>
              <View style={styles.footerDivider} />
              <TouchableOpacity onPress={handleJoinArchive}>
                <Text style={styles.footerLink}>Join Archive</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAwareWrapper>
    </View>
  );
}

const createStyles = (
  colors: typeof lightColors,
  elevations: ReturnType<typeof createElevation>,
) =>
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
    iconContainer: {
      alignItems: "center",
      marginTop: -40,
      marginBottom: theme.spacing.lg,
      zIndex: 10,
    },
    iconWrapper: {
      backgroundColor: colors.surface,
      padding: theme.spacing.lg,
      borderRadius: theme.borderRadius.xl,
      ...elevations.raised,
    },
    signInLink: {
      alignItems: "center",
      marginTop: theme.spacing.sm,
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
    footer: {
      marginTop: theme.spacing.xl,
      alignItems: "center",
    },
    footerDivider: {
      width: "100%",
      height: 1,
      backgroundColor: colors.outlineVariant,
      marginBottom: theme.spacing.xl,
    },
    footerLink: {
      fontFamily: font("display", "bold"),
      fontSize: theme.typography.size.base,
      color: colors.primaryBright,
    },
  });
