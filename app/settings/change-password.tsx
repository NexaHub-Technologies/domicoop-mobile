import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { sharedStyles as S, spacing } from "@/constants/theme";
import {
  Card,
  FormFields,
  FormScreen,
  Icon,
  Text,
  validateFields,
  type FieldSpec,
} from "@/components/ui";
import { auth } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http";

type Passwords = { current: string; new: string; confirm: string };

const PASSWORD_FIELDS: FieldSpec<Passwords>[] = [
  {
    key: "current",
    kind: "currentPassword",
    label: "Current password",
    placeholder: "Enter current password",
    rules: { required: "Current password is required" },
  },
  {
    key: "new",
    kind: "password",
    label: "New password",
    placeholder: "Enter new password",
    rules: {
      required: "New password is required",
      minLen: [8, "Password must be at least 8 characters"],
    },
  },
  {
    key: "confirm",
    kind: "password",
    label: "Confirm new password",
    placeholder: "Re-enter new password",
    rules: {
      required: "Please confirm your new password",
      custom: (v, all) => (v !== all.new ? "Passwords do not match" : undefined),
    },
  },
];

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [passwords, setPasswords] = useState<Passwords>({ current: "", new: "", confirm: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Passwords, string>>>({});

  const handleSave = async () => {
    const next = validateFields(PASSWORD_FIELDS, passwords);
    setErrors(next);
    if (Object.keys(next).length > 0) return;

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
    }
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
    <FormScreen
      title="Change password"
      stickySubmit
      submitTitle="Update password"
      onSubmit={handleSave}
      contentStyle={{ gap: 14 }}
    >
      <Text variant="body" color="muted" style={{ paddingHorizontal: spacing[2] }}>
        Choose a strong password to keep your passbook safe. Use at least 8 characters.
      </Text>
      <FormFields
        specs={PASSWORD_FIELDS}
        values={passwords}
        errors={errors}
        onChange={(key, value) => setPasswords((prev) => ({ ...prev, [key]: value }))}
      />
      <Card style={S.gap2}>
        {checks.map(({ label, done }) => (
          <View
            key={label}
            accessible
            accessibilityLabel={`${label}: ${done ? "done" : "not yet"}`}
            style={[S.rowCenter, S.gap2]}
          >
            {done ? (
              <Icon name="check" size={16} color="kolaText" strokeWidth={2.6} />
            ) : (
              <View style={[S.pill, styles.circle, { borderColor: colors.controlLine }]} />
            )}
            <Text variant="label" weight="regular" color={done ? "kolaText" : "muted"}>
              {label}
            </Text>
          </View>
        ))}
      </Card>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  circle: { width: 16, height: 16, borderWidth: 2 },
});
