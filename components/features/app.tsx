import React, { useEffect, useRef, useState } from "react";
import {
  LayoutAnimation,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useRouter } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, size, spacing, type Palette } from "@/constants/theme";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CheckRow,
  Icon,
  IconTile,
  Input,
  KenteStripe,
  ListCard,
  ListRow,
  Screen,
  Skeleton,
  Switch,
  TONES,
  Text,
  TextLink,
  TopBar,
  type IconName,
  type Tone,
} from "@/components/ui";
import type { ProspectusBlock } from "@/constants/prospectus";
import type { FAQ } from "@/constants/support";
import { useContributions, useLoans } from "@/hooks/useQueries";
import { session } from "@/lib/session";
import {
  getRelativeTime,
  type Notification,
  type NotificationType,
  type Profile,
} from "@/lib/types";
import { formatDate } from "@/lib/utils/format";

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: "Home", icon: "house" },
  loans: { label: "Loans", icon: "credit-card" },
  contributions: { label: "Savings", icon: "wallet" },
  announcements: { label: "News", icon: "megaphone" },
  profile: { label: "Profile", icon: "user" },
};

export const TabBar = React.memo(
  function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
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
  },
  (prev, next) => prev.state.index === next.state.index && prev.state.routes === next.state.routes,
);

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

const DOC_BARS: (keyof Palette)[] = ["primary", "ochre", "kola", "terracotta"];
const DOC_TONES: Tone[] = ["primary", "terracotta", "kola", "ochre"];

export type DocumentItem = { id: string | number; title: string; text: string };
export type DocumentSection = { id: number; title: string; data: DocumentItem[] };

type DocumentScreenProps = {
  title: string;
  onBack?: () => void;
  step?: string;
  headerExtra?: React.ReactNode;
  searchable?: boolean;
  hero?: React.ReactNode;
  blocks?: ProspectusBlock[];
  sections?: DocumentSection[];
  items?: DocumentItem[];
  agree?: { label: string; onContinue: () => void };
  after?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  scrollRef?: React.RefObject<ScrollViewInstance | null>;
  children?: React.ReactNode;
};

export function DocumentScreen(p: DocumentScreenProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const [agreed, setAgreed] = useState(false);
  const [query, setQuery] = useState("");
  const internalRef = useRef<ScrollViewInstance>(null);
  const ref = p.scrollRef ?? internalRef;
  const listTop = useRef(0);
  const sectionTops = useRef<Record<number, number>>({});
  const [current, setCurrent] = useState(p.sections?.[0]?.id ?? 0);

  const q = query.trim().toLowerCase();
  const match = (item: DocumentItem) =>
    !q || item.title.toLowerCase().includes(q) || item.text.toLowerCase().includes(q);
  const sections = p.sections
    ?.map((s) => ({ ...s, data: s.data.filter(match) }))
    .filter((s) => s.data.length);
  const items = p.items?.filter(match);
  const large = p.blocks?.length === 1;

  const jumpTo = (id: number) => {
    setCurrent(id);
    ref.current?.scrollTo({
      y: Math.max(0, listTop.current + (sectionTops.current[id] ?? 0) - spacing[3]),
      animated: true,
    });
  };

  return (
    <Screen
      scrollRef={ref}
      contentStyle={p.contentStyle}
      header={
        <>
          <TopBar title={p.title} onBack={p.onBack ?? (() => router.back())} right={p.step} />
          {p.searchable && (
            <View style={styles.docSearch}>
              <Input placeholder="Search…" value={query} onChangeText={setQuery} />
            </View>
          )}
          {p.headerExtra}
          {!!sections?.length && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chips}
              contentContainerStyle={styles.chipsContent}
            >
              {sections.map((section) => {
                const selected = section.id === current;
                return (
                  <Pressable
                    key={section.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Go to ${section.title}`}
                    accessibilityState={{ selected }}
                    onPress={() => jumpTo(section.id)}
                    style={[
                      styles.chip,
                      { backgroundColor: selected ? colors.ink : colors.surfaceSunken },
                    ]}
                  >
                    <Text variant="label" color={selected ? "sand" : "inkSoft"}>
                      {section.title}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </>
      }
      footer={
        p.agree ? (
          <>
            <CheckRow label={p.agree.label} checked={agreed} onChange={setAgreed} />
            <Button title="Continue" onPress={p.agree.onContinue} disabled={!agreed} fullWidth />
          </>
        ) : undefined
      }
    >
      {p.hero}
      {p.blocks?.map((block, index) => {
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
                    style={[styles.bar, { backgroundColor: colors[DOC_BARS[i % DOC_BARS.length]] }]}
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
      {sections && (
        <View
          style={{ gap: spacing[6] }}
          onLayout={(e) => {
            listTop.current = e.nativeEvent.layout.y;
          }}
        >
          {sections.map((section) => (
            <View
              key={section.id}
              style={{ gap: 10 }}
              onLayout={(e) => {
                sectionTops.current[section.id] = e.nativeEvent.layout.y;
              }}
            >
              <Text
                variant="titleSm"
                accessibilityRole="header"
                style={{ paddingHorizontal: spacing[1] }}
              >
                {section.id}. {section.title}
              </Text>
              {section.data.map((rule, i) => {
                const tone = TONES[DOC_TONES[i % DOC_TONES.length]];
                return (
                  <Card key={rule.id} style={[S.row, styles.definition]}>
                    <View
                      style={[S.center, styles.ruleNum, { backgroundColor: colors[tone.fill] }]}
                    >
                      <Text
                        variant="label"
                        weight="bold"
                        color={tone.text}
                        maxFontSizeMultiplier={1.1}
                      >
                        {rule.id}
                      </Text>
                    </View>
                    <View style={[S.flex, { gap: 3 }]}>
                      <Text variant="bodyLg" weight="semibold">
                        {rule.title}
                      </Text>
                      <Text variant="label" weight="regular" color="muted" style={styles.small}>
                        {rule.text}
                      </Text>
                    </View>
                  </Card>
                );
              })}
            </View>
          ))}
        </View>
      )}
      {items && (
        <View>
          {items.map((item, i) => {
            const tone = TONES[DOC_TONES[i % DOC_TONES.length]];
            return (
              <View
                key={item.id}
                style={[
                  S.row,
                  styles.policyRow,
                  i > 0 && [S.borderTop, { borderTopColor: colors.line }],
                ]}
              >
                <View
                  style={[
                    S.center,
                    S.pill,
                    styles.policyNum,
                    { backgroundColor: colors[tone.fill] },
                  ]}
                >
                  <Text
                    variant="caption"
                    weight="bold"
                    color={tone.text}
                    maxFontSizeMultiplier={1.1}
                  >
                    {item.id}
                  </Text>
                </View>
                <View style={[S.flex, { gap: 6 }]}>
                  <Text variant="bodyLg" weight="bold" accessibilityRole="header">
                    {item.title}
                  </Text>
                  <Text variant="body" color="inkSoft">
                    {item.text}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
      {p.children}
      {p.after}
    </Screen>
  );
}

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
  docSearch: { paddingHorizontal: spacing[4], paddingBottom: spacing[2] },
  chips: { flexGrow: 0, marginBottom: spacing[3] },
  chipsContent: { paddingHorizontal: spacing[4], gap: spacing[2] },
  chip: {
    minHeight: size.touchMin,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  ruleNum: { minWidth: 34, height: 30, paddingHorizontal: 5, borderRadius: radius.sm },
  policyRow: { gap: 14, paddingVertical: spacing[4] },
  policyNum: { width: 28, height: 28 },
  motif: { width: 88, height: 88, borderRadius: 28 },
  nightCard: { borderRadius: radius.hero },
  nightBody: { padding: spacing[5], gap: 10 },
  latestTag: { paddingHorizontal: 10, paddingVertical: 4 },
  faqHead: { minHeight: 60, paddingHorizontal: spacing[4], paddingVertical: spacing[3] },
  faqAnswer: { paddingLeft: 64, paddingRight: spacing[4], paddingBottom: spacing[4] },
});
