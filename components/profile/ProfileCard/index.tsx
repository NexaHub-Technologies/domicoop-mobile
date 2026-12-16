import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Avatar } from "@/components/common/Avatar";
import { Badge } from "@/components/common/Badge";
import { Card } from "@/components/common/Card";
import { Skeleton } from "@/components/common/Skeleton";
import { Text } from "@/components/common/Text";
import { useContributions } from "@/hooks/useContributions";
import { useLoans } from "@/hooks/useLoans";
import { session } from "@/lib/session";
import type { Profile } from "@/lib/types/sign-up";

const STATUS = {
  active: { label: "Active", badge: "success" },
  pending: { label: "Awaiting approval", badge: "pending" },
  suspended: { label: "Suspended", badge: "loan" },
} as const;

/** Who the member is, with three numbers about their membership. */
export const ProfileCard: React.FC<{ profile: Profile | null }> = ({ profile }) => {
  const { colors } = useTheme();
  const { contributions } = useContributions();
  const { loans } = useLoans();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    session.getEmail().then(setEmail, () => {});
  }, []);

  if (!profile) return <Skeleton height={176} borderRadius={radius.hero} />;

  const status = STATUS[profile.status];
  const paid = contributions.filter((item) => item.status === "verified").length;

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Avatar name={profile.full_name} image={profile.avatar_url} size={60} ring />
        <View style={styles.text}>
          <Text variant="titleMd" numberOfLines={2}>
            {profile.full_name}
          </Text>
          {email && (
            <Text variant="label" weight="regular" color="muted" numberOfLines={1}>
              {email}
            </Text>
          )}
          <Badge
            label={profile.member_no ? `${status.label} · ${profile.member_no}` : status.label}
            status={status.badge}
          />
        </View>
      </View>
      <View style={[styles.stats, { borderTopColor: colors.divider }]}>
        <Stat
          first
          label="Member since"
          value={String(new Date(profile.created_at).getFullYear())}
        />
        <Stat label="Paid this year" value={String(paid)} />
        <Stat label="Loans" value={String(loans.length)} />
      </View>
    </Card>
  );
};

const Stat: React.FC<{ label: string; value: string; first?: boolean }> = ({
  label,
  value,
  first = false,
}) => {
  const { colors } = useTheme();
  return (
    <View
      accessible
      style={[styles.stat, !first && [styles.statDivided, { borderLeftColor: colors.divider }]]}
    >
      <Text variant="caption" color="muted">
        {label}
      </Text>
      <Text variant="titleSm">{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: radius.hero, padding: spacing[5], gap: 18 },
  head: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  text: { flex: 1, gap: spacing[1] },
  stats: { flexDirection: "row", borderTopWidth: 1, paddingTop: spacing[4] },
  stat: { flex: 1, gap: 2 },
  statDivided: { borderLeftWidth: 1, paddingLeft: spacing[3] },
});
