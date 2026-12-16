import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Icon } from "@/components/common/Icon";
import { Input } from "@/components/common/Input";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { auth } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http";

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [errors, setErrors] = useState<{
    current?: string;
    new?: string;
    confirm?: string;
  }>({});

  const validateForm = () => {
    const newErrors: { current?: string; new?: string; confirm?: string } = {};

    if (!passwords.current) {
      newErrors.current = "Current password is required";
    }

    if (!passwords.new) {
      newErrors.new = "New password is required";
    } else if (passwords.new.length < 8) {
      newErrors.new = "Password must be at least 8 characters";
    }

    if (!passwords.confirm) {
      newErrors.confirm = "Please confirm your new password";
    } else if (passwords.new !== passwords.confirm) {
      newErrors.confirm = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsSaving(true);

    try {
      await auth.changePassword(passwords.current, passwords.new);
      Alert.alert(
        "Password changed",
        "Your password has been changed. This device stays signed in.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (error) {
      const reason =
        error instanceof ApiError && error.body && typeof error.body === "object"
          ? (error.body as { reason?: string }).reason
          : undefined;
      const message =
        reason === "wrong_password"
          ? "Your current password is incorrect. Please check it and try again."
          : error instanceof Error
            ? error.message
            : "Your password was not changed. Please try again.";
      Alert.alert("Could not change password", message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const checks = [
    { label: "At least 8 characters", done: passwords.new.length >= 8 },
    {
      label: "Letters and numbers",
      done: /[a-z]/i.test(passwords.new) && /[0-9]/.test(passwords.new),
    },
    { label: "A symbol such as ! or #", done: /[^a-zA-Z0-9]/.test(passwords.new) },
  ];

  return (
    <Screen
      keyboard
      header={<TopBar title="Change password" onBack={handleBack} />}
      footer={<Button title="Update password" onPress={handleSave} loading={isSaving} fullWidth />}
      contentStyle={styles.content}
    >
      <Text variant="body" color="muted" style={styles.lead}>
        Choose a strong password to keep your passbook safe. Use at least 8 characters.
      </Text>
      <Input
        label="Current password"
        placeholder="Enter current password"
        value={passwords.current}
        onChangeText={(text) => setPasswords({ ...passwords, current: text })}
        secureTextEntry
        textContentType="password"
        autoComplete="current-password"
        error={errors.current}
      />
      <Input
        label="New password"
        placeholder="Enter new password"
        value={passwords.new}
        onChangeText={(text) => setPasswords({ ...passwords, new: text })}
        secureTextEntry
        textContentType="newPassword"
        autoComplete="new-password"
        error={errors.new}
      />
      <Input
        label="Confirm new password"
        placeholder="Re-enter new password"
        value={passwords.confirm}
        onChangeText={(text) => setPasswords({ ...passwords, confirm: text })}
        secureTextEntry
        textContentType="newPassword"
        autoComplete="new-password"
        error={errors.confirm}
      />
      <Card style={styles.checks}>
        {checks.map((check) => (
          <CheckLine key={check.label} {...check} />
        ))}
      </Card>
    </Screen>
  );
}

const CheckLine: React.FC<{ label: string; done: boolean }> = ({ label, done }) => {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${done ? "done" : "not yet"}`}
      style={styles.check}
    >
      {done ? (
        <Icon name="check" size={16} color="kolaText" strokeWidth={2.6} />
      ) : (
        <View style={[styles.circle, { borderColor: colors.controlLine }]} />
      )}
      <Text variant="label" weight="regular" color={done ? "kolaText" : "muted"}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { gap: 14 },
  lead: { paddingHorizontal: spacing[2] },
  checks: { gap: spacing[2] },
  check: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  circle: { width: 16, height: 16, borderRadius: radius.pill, borderWidth: 2 },
});
