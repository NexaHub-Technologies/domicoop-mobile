import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { sharedStyles as S, spacing } from "@/constants/theme";
import { profileSettings } from "@/constants/profile";
import {
  Button,
  ConfirmationModal,
  ListCard,
  ListRow,
  Screen,
  SectionHeader,
  TabTitle,
  Text,
} from "@/components/ui";
import { ProfileCard } from "@/components/features/app";
import { useLogout } from "@/hooks/useAppLifecycle";
import { useProfile } from "@/hooks/useQueries";
type ModalKind = "logout" | "delete";

export default React.memo(function ProfileScreen() {
  const router = useRouter();
  const logout = useLogout();
  const { data: profile, isRefetching, refetch } = useProfile();
  const [modal, setModal] = useState<ModalKind | null>(null);

  const modalConfig =
    modal === "delete"
      ? {
          title: "Request account closure",
          message:
            "Your account and records will stay active while the cooperative reviews your request. An administrator will close it after any outstanding balances and obligations are settled.",
          confirmText: "Continue",
          isDestructive: true,
          onConfirm: () => {
            setModal(null);
            router.push("/settings/account-closure");
          },
        }
      : {
          title: "Log out",
          message:
            "Are you sure you want to log out? You'll need to sign in again to access your account.",
          confirmText: "Log Out",
          isDestructive: false,
          onConfirm: async () => {
            setModal(null);
            await logout();
          },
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
          <View key={section.title} style={S.gap3}>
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

        <View style={[S.row, styles.actions]}>
          <Button
            title="Log out"
            variant="secondary"
            onPress={() => setModal("logout")}
            style={styles.action}
          />
          <Button
            title="Request account closure"
            variant="danger"
            onPress={() => setModal("delete")}
            style={styles.action}
          />
        </View>
        <Text variant="caption" color="muted" align="center">
          DOMICOOP · Born to Dominate
        </Text>
      </Screen>

      <ConfirmationModal
        visible={modal !== null}
        cancelText="Cancel"
        onCancel={() => setModal(null)}
        {...modalConfig}
      />
    </>
  );
});

const styles = StyleSheet.create({
  actions: { gap: 10 },
  action: { flex: 1, paddingHorizontal: spacing[2] },
});
