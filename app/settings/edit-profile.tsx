import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { NIGERIAN_BANKS } from "@/constants/banks";
import { radius, spacing } from "@/constants/theme";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Icon } from "@/components/common/Icon";
import { Input } from "@/components/common/Input";
import { Screen } from "@/components/common/Screen";
import { Skeleton } from "@/components/common/Skeleton";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { DropdownSelect } from "@/components/forms/DropdownSelect";
import { InfoModal } from "@/components/modals/InfoModal";
import { PasswordModal } from "@/components/modals/PasswordModal";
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

  const update = (patch: Partial<FormState>) => setDraft((prev) => ({ ...prev, ...patch }));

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
          <Input
            label="Full name"
            placeholder="Enter your full name"
            value={formData.full_name}
            onChangeText={(full_name) => update({ full_name })}
            autoCapitalize="words"
          />
          <Input
            label="Phone number"
            placeholder="+234 801 234 5678"
            value={formData.phone}
            onChangeText={(phone) => update({ phone })}
            keyboardType="phone-pad"
          />
          <Input
            label="Address"
            placeholder="Enter your address"
            value={formData.address}
            onChangeText={(address) => update({ address })}
            autoCapitalize="sentences"
            multiline
          />
          <Input
            label="Next of kin"
            placeholder="Name – phone number"
            value={formData.next_of_kin}
            onChangeText={(next_of_kin) => update({ next_of_kin })}
            autoCapitalize="words"
            helper="We call this person in an emergency"
          />
        </Card>

        <Card style={styles.card}>
          <Text variant="titleSm" accessibilityRole="header">
            Bank details
          </Text>
          <DropdownSelect
            label="Bank"
            value={formData.bank_code}
            options={NIGERIAN_BANKS}
            onSelect={(bank_code) => {
              const bank = NIGERIAN_BANKS.find((b) => b.value === bank_code);
              update({ bank_code, bank_name: bank?.label ?? formData.bank_name });
            }}
            placeholder="Select your bank"
          />
          <Input
            label="Account number"
            placeholder="1234567890"
            value={formData.bank_account}
            onChangeText={(bank_account) => update({ bank_account })}
            keyboardType="numeric"
            helper="10 digits"
          />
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
