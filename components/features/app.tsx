import React, { useEffect, useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, View } from "react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, spacing, type Palette } from "@/constants/theme";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CheckRow,
  Icon,
  IconTile,
  KenteStripe,
  ListCard,
  ListRow,
  Skeleton,
  Switch,
  Text,
  TextLink,
  type IconName,
  type Tone,
} from "@/components/ui";
import type { ProspectusBlock } from "@/constants/prospectus";
import type { FAQ } from "@/constants/support";
import { useContributions } from "@/hooks/useContributions";
import { useLoans } from "@/hooks/useLoans";
import { session } from "@/lib/session";
import {
  getRelativeTime,
  type Notification,
  type NotificationType,
} from "@/lib/types/notifications";
import type { Profile } from "@/lib/types/sign-up";
import { formatDate } from "@/lib/utils/format";

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: "Home", icon: "house" },
  loans: { label: "Loans", icon: "credit-card" },
  contributions: { label: "Savings", icon: "wallet" },
  announcements: { label: "News", icon: "megaphone" },
  profile: { label: "Profile", icon: "user" },
};

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        S.row,
        S.borderTop,
        styles.tabBar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          paddingBottom: Math.max(spacing[3], insets.bottom),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = state.index === index;
        const tint = focused ? "primaryText" : "muted";
        return (
          <Pressable
            key={route.key}
            testID={`tab-${route.name}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={() => {
              const event = emitter.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
            style={[S.flex, S.alignCenter]}
          >
            <View
              style={[
                S.fullWidth,
                S.center,
                S.gap1,
                styles.tabContent,
                focused && { backgroundColor: colors.primaryTint },
              ]}
            >
              <View style={[S.center, styles.tabPill]}>
                <Icon name={tab.icon} color={tint} />
              </View>
              <Text
                variant="micro"
                weight={focused ? "bold" : "medium"}
                color={tint}
                maxFontSizeMultiplier={1.3}
                style={styles.tabLabel}
              >
                {tab.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const NOTIF_LOOK: Record<NotificationType, { icon: IconName; tone: Tone }> = {
  loan: { icon: "credit-card", tone: "terracotta" },
  contribution: { icon: "wallet", tone: "primary" },
  dividend: { icon: "hand-coins", tone: "kola" },
  security: { icon: "shield", tone: "neutral" },
  meeting: { icon: "calendar", tone: "ochre" },
  announcement: { icon: "megaphone", tone: "primary" },
};

export const NotificationRow = React.memo(function NotificationRow({
  notification,
  onPress,
  onActionPress,
}: {
  notification: Notification;
  onPress: () => void;
  onActionPress: (route: string) => void;
}) {
  const { colors } = useTheme();
  const { title, message, timestamp, isRead, type, action } = notification;
  const look = NOTIF_LOOK[type] ?? NOTIF_LOOK.announcement;
  return (
    <View style={!isRead && { backgroundColor: colors.ochreTint }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${isRead ? "" : "Unread. "}${title}. ${message}`}
        onPress={onPress}
        style={({ pressed }) => [S.row, S.gap3, styles.notifRow, pressed && S.pressed]}
      >
        <IconTile icon={look.icon} tone={look.tone} />
        <View style={[S.flex, { gap: 3 }]}>
          <View style={[S.row, S.gap2]}>
            <Text variant="body" weight="semibold" style={S.flex}>
              {title}
            </Text>
            <Text variant="caption" color="muted">
              {getRelativeTime(timestamp)}
            </Text>
          </View>
          <Text variant="label" weight="regular" color="muted" style={styles.notifMsg}>
            {message}
          </Text>
        </View>
        {!isRead && (
          <View style={[S.pill, styles.notifDot, { backgroundColor: colors.terracotta }]} />
        )}
      </Pressable>
      {action && (
        <TextLink
          title={action.label}
          onPress={() => onActionPress(action.route)}
          style={styles.notifAction}
        />
      )}
    </View>
  );
});

const PROFILE_STATUS = {
  active: { label: "Active", badge: "success" },
  pending: { label: "Awaiting approval", badge: "pending" },
  suspended: { label: "Suspended", badge: "loan" },
} as const;

export function ProfileCard({ profile }: { profile: Profile | null }) {
  const { colors } = useTheme();
  const { contributions } = useContributions();
  const { loans } = useLoans();
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    session.getEmail().then(setEmail, () => {});
  }, []);
  if (!profile) return <Skeleton height={176} borderRadius={radius.hero} />;
  const status = PROFILE_STATUS[profile.status];
  const stats = [
    { label: "Member since", value: String(new Date(profile.created_at).getFullYear()) },
    {
      label: "Paid this year",
      value: String(contributions.filter((c) => c.status === "verified").length),
    },
    { label: "Loans", value: String(loans.length) },
  ];
  return (
    <Card style={styles.profileCard}>
      <View style={[S.rowCenter, S.gap4]}>
        <Avatar name={profile.full_name} image={profile.avatar_url} size={60} ring />
        <View style={[S.flex, S.gap1]}>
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
      <View style={[S.row, S.borderTop, styles.profileStats, { borderTopColor: colors.divider }]}>
        {stats.map((stat, i) => (
          <View
            key={stat.label}
            accessible
            style={[
              S.flex,
              { gap: 2 },
              i > 0 && {
                borderLeftWidth: 1,
                borderLeftColor: colors.divider,
                paddingLeft: spacing[3],
              },
            ]}
          >
            <Text variant="caption" color="muted">
              {stat.label}
            </Text>
            <Text variant="titleSm">{stat.value}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

export const ToggleItem = ({
  icon,
  iconTone,
  label,
  subtitle,
  value,
  onValueChange,
  disabled = false,
}: {
  icon: IconName;
  iconTone?: Tone;
  label: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}) => (
  <ListRow
    icon={icon}
    iconTone={iconTone}
    title={label}
    subtitle={subtitle}
    trailing={
      <Switch value={value} onValueChange={onValueChange} label={label} disabled={disabled} />
    }
  />
);

const PROSPECTUS_BARS: (keyof Palette)[] = ["primary", "ochre", "kola", "terracotta"];

export function ProspectusBlocks({ blocks }: { blocks: ProspectusBlock[] }) {
  const { colors } = useTheme();
  const large = blocks.length === 1;
  return (
    <>
      {blocks.map((block, index) => {
        if (block.type === "paragraph") {
          return large && block.text.length < 260 ? (
            <Text key={index} variant="titleMd">
              {block.text}
            </Text>
          ) : (
            <Text key={index} variant="bodyLg" color="inkSoft" style={styles.paragraph}>
              {block.text}
            </Text>
          );
        }
        if (block.type === "bullets") {
          return (
            <View key={index} style={S.gap3}>
              {block.heading && (
                <Text variant="eyebrow" weight="bold" color="terracottaText">
                  {block.heading}
                </Text>
              )}
              {block.items.map((item, i) => (
                <View key={i} style={[S.row, S.gap3]}>
                  <View style={[S.pill, styles.bullet, { backgroundColor: colors.ochre }]} />
                  <Text variant="bodyLg" color="inkSoft" style={S.flex}>
                    {item}
                  </Text>
                </View>
              ))}
            </View>
          );
        }
        if (block.type === "definitions") {
          return (
            <View key={index} style={S.gap3}>
              {block.items.map((item, i) => (
                <Card key={item.term} style={[S.row, styles.definition]}>
                  <View
                    style={[
                      styles.bar,
                      { backgroundColor: colors[PROSPECTUS_BARS[i % PROSPECTUS_BARS.length]] },
                    ]}
                  />
                  <View style={[S.flex, S.gap1]}>
                    <Text variant="bodyLg" weight="bold">
                      {item.term}
                    </Text>
                    <Text
                      variant="label"
                      weight="regular"
                      color="muted"
                      style={styles.small}
                      selectable
                    >
                      {item.text}
                    </Text>
                  </View>
                </Card>
              ))}
            </View>
          );
        }
        return (
          <Card key={index} padded={false}>
            <View
              style={[S.row, S.gap2, styles.tableRow, { backgroundColor: colors.surfaceSunken }]}
            >
              {block.columns.map((col) => (
                <Text key={col} variant="caption" weight="bold" color="inkSoft" style={S.flex}>
                  {col}
                </Text>
              ))}
            </View>
            {block.rows.map((row, r) => (
              <View
                key={r}
                style={[
                  S.row,
                  S.gap2,
                  S.borderTop,
                  styles.tableRow,
                  { borderTopColor: colors.divider },
                ]}
              >
                {row.map((cell, c) => (
                  <Text
                    key={c}
                    variant="body"
                    weight={c === 0 ? "semibold" : "regular"}
                    color={c === 0 ? "ink" : "inkSoft"}
                    style={S.flex}
                  >
                    {cell}
                  </Text>
                ))}
              </View>
            ))}
          </Card>
        );
      })}
    </>
  );
}

export const AgreeFooter = ({
  label,
  agreed,
  onChange,
  onContinue,
}: {
  label: string;
  agreed: boolean;
  onChange: (agreed: boolean) => void;
  onContinue: () => void;
}) => (
  <>
    <CheckRow label={label} checked={agreed} onChange={onChange} />
    <Button title="Continue" onPress={onContinue} disabled={!agreed} fullWidth />
  </>
);

const STRENGTH_LOOK: Record<
  "weak" | "medium" | "strong",
  { label: string; bars: number; fill: keyof Palette; text: keyof Palette }
> = {
  weak: { label: "Weak", bars: 1, fill: "terracotta", text: "terracottaText" },
  medium: { label: "Medium", bars: 2, fill: "ochre", text: "ochreText" },
  strong: { label: "Strong", bars: 3, fill: "kola", text: "kolaText" },
};

export function PasswordStrength({ password }: { password: string }) {
  const { colors } = useTheme();
  if (!password) return null;
  const score = [
    password.length >= 8,
    password.length >= 12,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;
  const look = STRENGTH_LOOK[score <= 2 ? "weak" : score <= 4 ? "medium" : "strong"];
  return (
    <View
      style={[S.rowCenter, S.gap3]}
      accessible
      accessibilityLabel={`Password strength: ${look.label}`}
    >
      <View style={[S.flex, S.row, S.gap1]}>
        {[1, 2, 3].map((b) => (
          <View
            key={b}
            style={[
              S.flex,
              styles.strengthBar,
              { backgroundColor: b <= look.bars ? colors[look.fill] : colors.line },
            ]}
          />
        ))}
      </View>
      <Text variant="caption" weight="semibold" color={look.text}>
        {look.label}
      </Text>
    </View>
  );
}

export const AuthHeading = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={S.gap2}>
    <Text variant="titleXl" accessibilityRole="header">
      {title}
    </Text>
    <Text variant="bodyLg" color="muted">
      {children}
    </Text>
  </View>
);

export function MotifTile({ icon }: { icon: IconName }) {
  const { colors } = useTheme();
  return (
    <View style={[S.hidden, styles.motif, { backgroundColor: colors.ochreTint }]}>
      <View style={[S.flex, S.center]}>
        <Icon name={icon} size={40} color="ochreText" />
      </View>
      <KenteStripe height={10} />
    </View>
  );
}

export function LatestAnnouncement({
  announcement,
  onPress,
}: {
  announcement: Notification;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && S.pressedSoft}
    >
      <Card tone="night" padded={false} style={styles.nightCard}>
        <KenteStripe on="night" />
        <View style={styles.nightBody}>
          <View
            style={[S.selfStart, S.pill, styles.latestTag, { backgroundColor: colors.goldOnNight }]}
          >
            <Text variant="micro" color="onOchre">
              LATEST
            </Text>
          </View>
          <Text variant="titleMd" color="onNight">
            {announcement.title}
          </Text>
          <Text variant="body" color="onNightMuted" numberOfLines={4}>
            {announcement.message}
          </Text>
          <Text variant="caption" color="onNightMuted">
            Posted {formatDate(announcement.timestamp)}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

export function AnnouncementCard({
  announcement,
  onPress,
}: {
  announcement: Notification;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && S.pressedSoft}
    >
      <Card style={[S.row, { gap: 14 }]}>
        <View style={[styles.bar, { backgroundColor: colors.primary }]} />
        <View style={[S.flex, { gap: 6 }]}>
          <Text variant="caption" color="muted">
            {formatDate(announcement.timestamp)}
          </Text>
          <Text variant="bodyLg" weight="semibold">
            {announcement.title}
          </Text>
          <Text
            variant="label"
            weight="regular"
            color="muted"
            numberOfLines={3}
            style={styles.small}
          >
            {announcement.message}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

export function FAQAccordion({ faqs }: { faqs: FAQ[] }) {
  const { colors } = useTheme();
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);
  return (
    <ListCard>
      {faqs.map((faq) => {
        const isOpen = faq.id === openId;
        return (
          <View key={faq.id} style={isOpen && { backgroundColor: colors.sand }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setOpenId((c) => (c === faq.id ? null : faq.id));
              }}
              style={[S.rowCenter, S.gap3, styles.faqHead]}
            >
              <IconTile icon={faq.icon} tone={faq.tone} size={36} iconSize={18} />
              <Text variant="bodyLg" weight="semibold" style={S.flex}>
                {faq.question}
              </Text>
              <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={18} color="iconMuted" />
            </Pressable>
            {isOpen && (
              <Text variant="body" color="inkSoft" style={styles.faqAnswer}>
                {faq.answer}
              </Text>
            )}
          </View>
        );
      })}
    </ListCard>
  );
}

const styles = StyleSheet.create({
  tabBar: { paddingTop: spacing[2], paddingHorizontal: spacing[2] },
  tabContent: { minHeight: 64, borderRadius: radius.button, paddingVertical: 6 },
  tabPill: { width: 52, height: 30 },
  tabLabel: { letterSpacing: 0 },
  notifRow: { paddingVertical: 14, paddingHorizontal: spacing[4] },
  notifMsg: { lineHeight: 19 },
  notifDot: { width: 8, height: 8, marginTop: 6 },
  notifAction: { marginLeft: spacing[4] + 40 + spacing[3], marginBottom: spacing[2] },
  profileCard: { borderRadius: radius.hero, padding: spacing[5], gap: 18 },
  profileStats: { paddingTop: spacing[4] },
  paragraph: { lineHeight: 25 },
  bullet: { width: 8, height: 8, marginTop: 8 },
  definition: { gap: 14, paddingVertical: 14 },
  bar: { width: 6, borderRadius: radius.xs },
  small: { lineHeight: 20 },
  tableRow: { paddingVertical: spacing[3], paddingHorizontal: spacing[4] },
  strengthBar: { height: 6, borderRadius: 3 },
  motif: { width: 88, height: 88, borderRadius: 28 },
  nightCard: { borderRadius: radius.hero },
  nightBody: { padding: spacing[5], gap: 10 },
  latestTag: { paddingHorizontal: 10, paddingVertical: 4 },
  faqHead: { minHeight: 60, paddingHorizontal: spacing[4], paddingVertical: spacing[3] },
  faqAnswer: { paddingLeft: 64, paddingRight: spacing[4], paddingBottom: spacing[4] },
});
