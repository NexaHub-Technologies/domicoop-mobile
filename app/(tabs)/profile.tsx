import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { spacing } from "@/constants/theme";
import { profileSettings } from "@/constants/profile";
import { Button } from "@/components/common/Button";
import { ListCard } from "@/components/common/ListCard";
import { ListRow } from "@/components/common/ListRow";
import { Screen } from "@/components/common/Screen";
import { SectionHeader } from "@/components/common/SectionHeader";
import { TabTitle } from "@/components/common/TabTitle";
import { Text } from "@/components/common/Text";
import { ConfirmationModal } from "@/components/modals/ConfirmationModal";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { useLogout } from "@/hooks/useLogout";
import { useProfile } from "@/hooks/useProfile";

export default function ProfileScreen() {
  const router = useRouter();
  const logout = useLogout();
  const { data: profile, isRefetching, refetch } = useProfile();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    await logout();
  };

  const openClosureRequest = () => {
    setShowDeleteModal(false);
    router.push("/settings/account-closure");
  };

  return (
    <>
      <Screen
        tab
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        header={<TabTitle title="Profile" />}
      >
        <ProfileCard profile={profile ?? null} />

        {profileSettings.map((section) => (
          <View key={section.title} style={styles.section}>
            <SectionHeader title={section.title} />
            <ListCard>
              {section.items.map((item) => (
                <ListRow
                  key={item.title}
                  title={item.title}
                  subtitle={item.subtitle}
                  icon={item.icon}
                  iconTone={item.tone}
                  onPress={() => router.push(item.route)}
                />
              ))}
            </ListCard>
          </View>
        ))}

        <View style={styles.actions}>
          <Button
            title="Log out"
            variant="secondary"
            onPress={() => setShowLogoutModal(true)}
            style={styles.action}
          />
          <Button
            title="Request account closure"
            variant="danger"
            onPress={() => setShowDeleteModal(true)}
            style={styles.action}
          />
        </View>
        <Text variant="caption" color="muted" align="center">
          DOMICOOP · Born to Dominate
        </Text>
      </Screen>

      <ConfirmationModal
        visible={showLogoutModal}
        title="Log out"
        message="Are you sure you want to log out? You'll need to sign in again to access your account."
        confirmText="Log Out"
        cancelText="Cancel"
        onConfirm={confirmLogout}
        onCancel={() => setShowLogoutModal(false)}
      />

      <ConfirmationModal
        visible={showDeleteModal}
        title="Request account closure"
        message="Your account and records will stay active while the cooperative reviews your request. An administrator will close it after any outstanding balances and obligations are settled."
        confirmText="Continue"
        cancelText="Cancel"
        onConfirm={openClosureRequest}
        onCancel={() => setShowDeleteModal(false)}
        isDestructive
      />
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing[3] },
  actions: { flexDirection: "row", gap: 10 },
  action: { flex: 1, paddingHorizontal: spacing[2] },
});
