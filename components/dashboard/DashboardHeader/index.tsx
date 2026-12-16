import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { lightColors, radius, size, spacing } from "@/constants/theme";
import { Badge, type BadgeStatus } from "@/components/common/Badge";
import { IconButton } from "@/components/common/IconButton";
import { Skeleton } from "@/components/common/Skeleton";
import { Text } from "@/components/common/Text";
import { useProfile } from "@/hooks/useProfile";
import { useUnreadCount } from "@/hooks/useUnreadCount";
import type { Profile } from "@/lib/types/sign-up";

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning,";
  if (hour < 17) return "Good afternoon,";
  return "Good evening,";
};

const MEMBER_STATUS: Record<Profile["status"], { label: string; badge: BadgeStatus }> = {
  active: { label: "Active member", badge: "success" },
  pending: { label: "Awaiting approval", badge: "pending" },
  suspended: { label: "Suspended", badge: "loan" },
};

export const DashboardHeader: React.FC = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const { data: profile, isPending } = useProfile();
  const unreadCount = useUnreadCount();

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={[styles.logo, { borderColor: colors.line }]}>
          <Image
            source={require("@/assets/images/logos/domicoop_logo.png")}
            style={styles.logoImage}
            resizeMode="contain"
            accessibilityLabel="DOMICOOP"
          />
        </View>
        <View style={styles.name}>
          <Text variant="eyebrow" color="muted">
            {getGreeting()}
          </Text>
          {isPending ? (
            <Skeleton width={140} height={22} />
          ) : (
            <Text variant="titleMd" numberOfLines={1}>
              {profile?.full_name || "Member"}
            </Text>
          )}
        </View>
        <IconButton
          icon="bell"
          label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
          count={unreadCount}
          onPress={() => router.push("/notifications")}
        />
      </View>
      {profile && (
        <View style={styles.member}>
          <Badge
            label={MEMBER_STATUS[profile.status].label}
            status={MEMBER_STATUS[profile.status].badge}
          />
          {profile.member_no && (
            <Text variant="caption" color="muted">
              No. {profile.member_no}
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing[5],
    paddingTop: spacing[4],
    paddingBottom: spacing[4],
    gap: spacing[3],
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  logo: {
    width: size.touchMin,
    height: size.touchMin,
    borderRadius: radius.pill,
    borderWidth: 1,
    // Light in both themes, as the letters in the mark are black.
    backgroundColor: lightColors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: { width: 36, height: 36 },
  name: { flex: 1, gap: 2 },
  member: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
});
