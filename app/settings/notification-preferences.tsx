import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import {
  Badge,
  Button,
  ListCard,
  ListRow,
  Screen,
  SectionHeader,
  Skeleton,
  Switch,
  Text,
  TextLink,
  TopBar,
  type IconName,
  type Tone,
} from "@/components/ui";
import { ToggleItem } from "@/components/features/app";

import { notificationsApi } from "@/lib/api/notifications.api";
import {
  DEFAULT_PREFERENCES,
  NotificationPreferences,
  NotificationType,
} from "@/lib/types/notifications";

const PREFERENCES_QUERY_KEY = ["notification-preferences"] as const;
const LOCAL_PREFS_KEY = "notif_prefs_v2";

const CATEGORY_ROWS: {
  key: NotificationType;
  label: string;
  subtitle: string;
  icon: IconName;
  tone: Tone;
}[] = [
  {
    key: "loan",
    label: "Loans",
    subtitle: "Approvals, payouts and repayment reminders",
    icon: "credit-card",
    tone: "terracotta",
  },
  {
    key: "contribution",
    label: "Contributions",
    subtitle: "Due reminders and payment confirmations",
    icon: "plus",
    tone: "primary",
  },
  {
    key: "dividend",
    label: "Dividends",
    subtitle: "Payout announcements",
    icon: "hand-coins",
    tone: "kola",
  },
  {
    key: "meeting",
    label: "Meetings",
    subtitle: "AGM and general meeting notices",
    icon: "calendar",
    tone: "ochre",
  },
];

export default function NotificationPreferencesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors } = useTheme();

  const { data: loadedPrefs, isPending } = useQuery({
    queryKey: PREFERENCES_QUERY_KEY,
    queryFn: async (): Promise<NotificationPreferences> => {
      const server = await notificationsApi.getPreferences();
      if (server) return server;
      try {
        const stored = await AsyncStorage.getItem(LOCAL_PREFS_KEY);
        if (stored) return JSON.parse(stored) as NotificationPreferences;
      } catch {
        // ignore
      }
      return DEFAULT_PREFERENCES;
    },
    staleTime: 5 * 60_000,
  });

  const [edits, setEdits] = useState<NotificationPreferences | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const draft = edits ?? loadedPrefs ?? DEFAULT_PREFERENCES;

  const setCategory = (key: NotificationType, value: boolean) =>
    setEdits({ ...draft, categories: { ...draft.categories, [key]: value } });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await notificationsApi.updatePreferences(draft);
      queryClient.setQueryData(PREFERENCES_QUERY_KEY, updated);
      setEdits(null);
      Alert.alert("Saved", "Your notification preferences have been updated.");
    } catch {
      try {
        await AsyncStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(draft));
        Alert.alert("Saved on this device", "Preferences will sync once you're back online.");
      } catch {
        Alert.alert("Something went wrong", "Your preferences could not be saved. Try again.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen
      header={<TopBar title="Notifications" onBack={() => router.back()} />}
      footer={
        !isPending && (
          <Button
            title={isSaving ? "Saving..." : "Save preferences"}
            onPress={handleSave}
            disabled={isSaving}
            fullWidth
          />
        )
      }
    >
      <Text variant="body" color="muted" style={styles.intro}>
        Choose how and when DOMICOOP reaches you.
      </Text>

      {isPending ? (
        <>
          <Skeleton height={92} borderRadius={radius.card} />
          <Skeleton height={280} borderRadius={radius.card} />
        </>
      ) : (
        <>
          <View style={[styles.push, { backgroundColor: colors.primary }]}>
            <View style={styles.pushText}>
              <Text variant="titleSm" color="onPrimary">
                Push notifications
              </Text>
              <Text variant="caption" color="onPrimaryMuted">
                Alerts on this phone. Your history stays in the app if you turn this off.
              </Text>
            </View>
            <Switch
              onPrimary
              label="Push notifications"
              value={draft.pushEnabled}
              onValueChange={(pushEnabled) => setEdits({ ...draft, pushEnabled })}
            />
          </View>

          <View style={styles.group}>
            <SectionHeader title="What you hear about" />
            <ListCard>
              {CATEGORY_ROWS.map((row) => (
                <ToggleItem
                  key={row.key}
                  icon={row.icon}
                  iconTone={row.tone}
                  label={row.label}
                  subtitle={row.subtitle}
                  value={draft.categories[row.key]}
                  onValueChange={(value) => setCategory(row.key, value)}
                />
              ))}
            </ListCard>
          </View>

          <View style={styles.group}>
            <SectionHeader title="Always on" />
            <ListCard>
              <ListRow
                icon="shield"
                iconTone="neutral"
                title="Security alerts"
                subtitle="Sign-ins and password changes"
                trailing={<Badge label="Required" />}
              />
            </ListCard>
          </View>

          <TextLink
            title="Restore default settings"
            onPress={() => setEdits(DEFAULT_PREFERENCES)}
            style={styles.restore}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { paddingHorizontal: spacing[2] },
  push: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: spacing[4],
    borderRadius: radius.card,
  },
  pushText: { flex: 1, gap: spacing[1] },
  group: { gap: spacing[3] },
  restore: { alignSelf: "center" },
});
