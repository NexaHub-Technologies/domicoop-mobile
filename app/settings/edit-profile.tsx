import React, { useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { radius, spacing } from '@/constants/theme';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Icon } from '@/components/common/Icon';
import { Input } from '@/components/common/Input';
import { Screen } from '@/components/common/Screen';
import { Skeleton } from '@/components/common/Skeleton';
import { Text } from '@/components/common/Text';
import { TopBar } from '@/components/common/TopBar';
import { DropdownSelect } from '@/components/forms/DropdownSelect';
import { InfoModal } from '@/components/modals/InfoModal';
import { PasswordModal } from '@/components/modals/PasswordModal';
import { PROFILE_QUERY_KEY } from '@/hooks/useProfile';
import { auth } from '@/lib/api/auth.api';
import { members } from '@/lib/api/members.api';
import { refusalReason } from '@/lib/payments';
import { session } from '@/lib/session';
import type { Profile } from '@/lib/types/sign-up';

const NIGERIAN_BANKS = [
  { value: '044', label: 'Access Bank' },
  { value: '023', label: 'Citibank Nigeria' },
  { value: '050', label: 'Ecobank Nigeria' },
  { value: '070', label: 'Fidelity Bank' },
  { value: '011', label: 'First Bank of Nigeria' },
  { value: '214', label: 'First City Monument Bank' },
  { value: '058', label: 'Guaranty Trust Bank' },
  { value: '030', label: 'Heritage Bank' },
  { value: '301', label: 'Jaiz Bank' },
  { value: '082', label: 'Keystone Bank' },
  { value: '076', label: 'Polaris Bank' },
  { value: '039', label: 'Stanbic IBTC Bank' },
  { value: '232', label: 'Sterling Bank' },
  { value: '032', label: 'Union Bank of Nigeria' },
  { value: '033', label: 'United Bank for Africa' },
  { value: '215', label: 'Unity Bank' },
  { value: '035', label: 'Wema Bank' },
  { value: '057', label: 'Zenith Bank' },
  { value: '559', label: 'Coronation Merchant Bank' },
  { value: '502', label: 'Providus Bank' },
  { value: '526', label: 'Parallex Bank' },
  { value: '503', label: 'SunTrust Bank' },
  { value: '101', label: 'ProvidusBank' },
];

export default function EditProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [member, setMember] = useState<Profile | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [askPassword, setAskPassword] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    address: '',
    bank_name: '',
    bank_code: '',
    bank_account: '',
    next_of_kin: '',
  });

  useEffect(() => {
    loadProfile();
    session.getEmail().then(setEmail, () => {});
  }, []);

  const loadProfile = async () => {
    try {
      const profile = await members.getProfile();
      setMember(profile);
      setFormData({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        bank_name: profile.bank_name || '',
        bank_code: profile.bank_code || '',
        bank_account: profile.bank_account || '',
        next_of_kin: profile.next_of_kin || '',
      });
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const save = async (confirmToken?: string) => {
    const updated = await members.updateProfile(formData, confirmToken);
    queryClient.setQueryData(PROFILE_QUERY_KEY, updated);
    const usableFrom = updated.bank_usable_from;
    setSavedMessage(
      usableFrom
        ? `Your profile has been updated. To keep your money safe, nothing is paid to the new bank account until ${new Date(usableFrom).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}.`
        : 'Your profile has been updated successfully.',
    );
  };

  const handleSave = async (confirmToken?: string) => {
    setIsSaving(true);

    try {
      await save(confirmToken);
    } catch (error) {
      if (refusalReason(error) === 'confirm_password') {
        setAskPassword(true);
      } else {
        console.error('Failed to save profile:', error);
        setSaveError(
          error instanceof Error ? error.message : 'Your changes were not saved. Please try again.',
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePassword = async (password: string) => {
    const proof = await auth.confirmPassword(password);
    // iOS cannot open the result dialog while this one is still up.
    setAskPassword(false);
    await handleSave(proof);
  };

  const handleBack = () => {
    router.back();
  };

  const handleBankSelect = (code: string) => {
    const bank = NIGERIAN_BANKS.find((b) => b.value === code);
    setFormData((prev) => ({
      ...prev,
      bank_code: code,
      bank_name: bank?.label ?? prev.bank_name,
    }));
  };

  const header = <TopBar title="Edit profile" onBack={handleBack} />;

  if (isLoading) {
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
              {[email, member.member_no].filter(Boolean).join(' · ')}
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
            onChangeText={(text) => setFormData((prev) => ({ ...prev, full_name: text }))}
            autoCapitalize="words"
          />
          <Input
            label="Phone number"
            placeholder="+234 801 234 5678"
            value={formData.phone}
            onChangeText={(text) => setFormData((prev) => ({ ...prev, phone: text }))}
            keyboardType="phone-pad"
          />
          <Input
            label="Address"
            placeholder="Enter your address"
            value={formData.address}
            onChangeText={(text) => setFormData((prev) => ({ ...prev, address: text }))}
            autoCapitalize="sentences"
            multiline
          />
          <Input
            label="Next of kin"
            placeholder="Name – phone number"
            value={formData.next_of_kin}
            onChangeText={(text) => setFormData((prev) => ({ ...prev, next_of_kin: text }))}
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
            onSelect={handleBankSelect}
            placeholder="Select your bank"
          />
          <Input
            label="Account number"
            placeholder="1234567890"
            value={formData.bank_account}
            onChangeText={(text) => setFormData((prev) => ({ ...prev, bank_account: text }))}
            keyboardType="numeric"
            helper="10 digits"
          />
          <View style={styles.note}>
            <Icon name="lock" size={16} color="muted" />
            <Text variant="caption" color="muted" style={styles.noteText}>
              Changing your bank asks for your password. Loans and dividends are paid to this account.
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
        message={savedMessage ?? ''}
        primaryButtonText="Done"
        showCloseButton={false}
      />

      <InfoModal
        visible={saveError !== null}
        onClose={() => setSaveError(null)}
        icon="info"
        tone="terracotta"
        title="Not saved"
        message={saveError ?? ''}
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
  who: { alignItems: 'center', gap: 10 },
  card: { gap: 14 },
  note: { flexDirection: 'row', gap: spacing[2] },
  noteText: { flex: 1 },
});
