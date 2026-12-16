import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { NIGERIAN_BANKS } from "@/constants/banks";
import { radius, spacing } from "@/constants/theme";
import {
  Avatar,
  Button,
  Card,
  FormFields,
  Icon,
  InfoModal,
  PasswordModal,
  Screen,
  Skeleton,
  Text,
  TopBar,
  field,
} from "@/components/ui";
import { PROFILE_QUERY_KEY, useProfile } from "@/hooks/useProfile";
import { auth } from "@/lib/api/auth.api";
import { members } from "@/lib/api/members.api";
import { refusalReason } from "@/lib/payments";
import { session } from "@/lib/session";

type FormState = {
  full_name: string;
  phone: string;
  address: string;
  bank_name: string;
  bank_code: string;
  bank_account: string;
  next_of_kin: string;
};

const f = field<FormState>;

const PERSONAL_FIELDS = [
  f("full_name", "Full name", "Enter your full name", { kind: "words" }),
  f("phone", "Phone number", "+234 801 234 5678", { kind: "phone" }),
  f("address", "Address", "Enter your address", { kind: "multiline" }),
  f("next_of_kin", "Next of kin", "Name – phone number", {
    kind: "words",
    helper: "We call this person in an emergency",
  }),
];

const BANK_FIELDS = [
  f("bank_code", "Bank", "Select your bank", { kind: "select", options: NIGERIAN_BANKS }),
  f("bank_account", "Account number", "1234567890", { kind: "numeric", helper: "10 digits" }),
];

export default function EditProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: member, isPending } = useProfile();
  const [email, setEmail] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<FormState>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [askPassword, setAskPassword] = useState(false);

  useEffect(() => {
    session.getEmail().then(setEmail, () => {});
  }, []);

  const formData: FormState = {
    full_name: draft.full_name ?? member?.full_name ?? "",
    phone: draft.phone ?? member?.phone ?? "",
    address: draft.address ?? member?.address ?? "",
    bank_name: draft.bank_name ?? member?.bank_name ?? "",
    bank_code: draft.bank_code ?? member?.bank_code ?? "",
    bank_account: draft.bank_account ?? member?.bank_account ?? "",
    next_of_kin: draft.next_of_kin ?? member?.next_of_kin ?? "",
  };

  const handleFieldChange = (key: keyof FormState, value: string) => {
    if (key === "bank_code") {
      const bank = NIGERIAN_BANKS.find((b) => b.value === value);
      setDraft((prev) => ({
        ...prev,
        bank_code: value,
        bank_name: bank?.label ?? formData.bank_name,
      }));
    } else {
      setDraft((prev) => ({ ...prev, [key]: value }));
    }
  };

  const handleSave = async (confirmToken?: string) => {
    setIsSaving(true);
    try {
      const updated = await members.updateProfile(formData, confirmToken);
      queryClient.setQueryData(PROFILE_QUERY_KEY, updated);
      const usableFrom = updated.bank_usable_from;
      setSavedMessage(
        usableFrom
          ? `Your profile has been updated. To keep your money safe, nothing is paid to the new bank account until ${new Date(usableFrom).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}.`
          : "Your profile has been updated successfully.",
      );
    } catch (error) {
      if (refusalReason(error) === "confirm_password") {
        setAskPassword(true);
      } else {
        setSaveError(
          error instanceof Error ? error.message : "Your changes were not saved. Please try again.",
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePassword = async (password: string) => {
    const proof = await auth.confirmPassword(password);
    setAskPassword(false);
    await handleSave(proof);
  };

  const header = <TopBar title="Edit profile" onBack={() => router.back()} />;

  if (isPending && !member) {
    return (
      <Screen header={header}>
        <Skeleton height={360} borderRadius={radius.card} />
        <Skeleton height={240} borderRadius={radius.card} />
      </Screen>
    );
  }

  return (
    <>
      <Screen
        keyboard
        header={header}
        footer={
          <Button title="Save changes" onPress={() => handleSave()} loading={isSaving} fullWidth />
        }
        contentStyle={styles.content}
      >
        {member && (
          <View style={styles.who}>
            <Avatar name={member.full_name} image={member.avatar_url} size={82} ring />
            <Text variant="label" weight="regular" color="muted" align="center">
              {[email, member.member_no].filter(Boolean).join(" · ")}
            </Text>
          </View>
        )}

        <Card style={styles.card}>
          <Text variant="titleSm" accessibilityRole="header">
            Personal information
          </Text>
          <FormFields specs={PERSONAL_FIELDS} values={formData} onChange={handleFieldChange} />
        </Card>

        <Card style={styles.card}>
          <Text variant="titleSm" accessibilityRole="header">
            Bank details
          </Text>
          <FormFields specs={BANK_FIELDS} values={formData} onChange={handleFieldChange} />
          <View style={styles.note}>
            <Icon name="lock" size={16} color="muted" />
            <Text variant="caption" color="muted" style={styles.noteText}>
              Changing your bank asks for your password. Loans and dividends are paid to this
              account.
            </Text>
          </View>
        </Card>
      </Screen>

      <InfoModal
        visible={savedMessage !== null}
        onClose={() => {
          setSavedMessage(null);
          router.back();
        }}
        icon="check-circle"
        title="Profile updated"
        message={savedMessage ?? ""}
        primaryButtonText="Done"
        showCloseButton={false}
      />

      <InfoModal
        visible={saveError !== null}
        onClose={() => setSaveError(null)}
        icon="info"
        tone="terracotta"
        title="Not saved"
        message={saveError ?? ""}
        showCloseButton={false}
      />

      <PasswordModal
        visible={askPassword}
        message="You changed your bank account. Enter your password so we know it is you."
        onSubmit={handlePassword}
        onCancel={() => setAskPassword(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[5], paddingTop: spacing[2] },
  who: { alignItems: "center", gap: 10 },
  card: { gap: 14 },
  note: { flexDirection: "row", gap: spacing[2] },
  noteText: { flex: 1 },
});
