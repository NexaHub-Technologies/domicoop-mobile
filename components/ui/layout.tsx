import React from "react";
import {
  KeyboardAvoidingView,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Stack } from "expo-router";
import { PaystackProvider } from "react-native-paystack-webview";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, size, spacing, type Palette } from "@/constants/theme";
import type { IconName } from "./Icon";
import { Card, Skeleton, StepBar, Text, type Tone } from "./primitives";
import { IconButton, TextLink } from "./controls";
import { EmptyState, LoadError, OfflineNote } from "./feedback";

const PAYSTACK_PUBLIC_KEY = (process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY as string) || "";

export const renderRefreshControl = (
  colors: Palette,
  refreshing: boolean,
  onRefresh: () => void,
) => (
  <RefreshControl
    refreshing={refreshing}
    onRefresh={onRefresh}
    tintColor={colors.primaryText}
    colors={[colors.primary]}
    progressBackgroundColor={colors.surface}
  />
);

export function BottomBar({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        S.borderTop,
        S.gap3,
        styles.bottomBar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          paddingBottom: Math.max(28, insets.bottom + spacing[3]),
        },
      ]}
    >
      {children}
    </View>
  );
}

export function Screen({
  children,
  header,
  footer,
  scroll = true,
  keyboard = false,
  tab = false,
  refreshing = false,
  onRefresh,
  scrollRef,
  scrollEnabled = true,
  contentStyle,
}: {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  scroll?: boolean;
  keyboard?: boolean;
  tab?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  scrollRef?: React.Ref<ScrollViewInstance>;
  scrollEnabled?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const paddingBottom = footer || tab ? spacing[6] : insets.bottom + spacing[6];
  const body = scroll ? (
    <ScrollView
      ref={scrollRef}
      style={S.flex}
      scrollEnabled={scrollEnabled}
      nestedScrollEnabled
      contentContainerStyle={[styles.scrollContent, { paddingBottom }, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh && renderRefreshControl(colors, refreshing, onRefresh)}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={S.flex}>{children}</View>
  );
  const content = (
    <>
      {body}
      {footer && <BottomBar>{footer}</BottomBar>}
    </>
  );
  return (
    <SafeAreaView edges={["top"]} style={[S.flex, { backgroundColor: colors.sand }]}>
      {header}
      {keyboard ? (
        <KeyboardAvoidingView behavior="padding" style={S.flex}>
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

export const TopBar = ({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) => (
  <View style={[S.rowCenter, S.gap2, styles.topBar]}>
    <View style={styles.topSide}>
      {onBack && <IconButton icon="chevron-left" label="Back" onPress={onBack} />}
    </View>
    <Text
      variant="titleSm"
      align="center"
      numberOfLines={1}
      accessibilityRole="header"
      style={S.flex}
    >
      {title}
    </Text>
    <View style={[styles.topSide, S.alignEnd]}>
      {typeof right === "string" ? (
        <Text variant="caption" weight="semibold" color="muted">
          {right}
        </Text>
      ) : (
        right
      )}
    </View>
  </View>
);

export const TabTitle = ({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) => (
  <View style={[S.row, S.gap3, styles.tabTitle]}>
    <View style={[S.flex, S.gap1]}>
      <Text variant="titleXl" accessibilityRole="header">
        {title}
      </Text>
      {!!subtitle && (
        <Text variant="body" color="muted">
          {subtitle}
        </Text>
      )}
    </View>
    {right}
  </View>
);

export const SectionHeader = ({
  title,
  action,
  note,
}: {
  title: string;
  action?: { label: string; onPress: () => void };
  note?: string;
}) => (
  <View style={[S.rowBetween, S.gap3]}>
    <Text variant="eyebrow" color="muted" accessibilityRole="header" style={S.shrink}>
      {title}
    </Text>
    {action ? (
      <TextLink title={action.label} onPress={action.onPress} variant="label" style={styles.link} />
    ) : (
      !!note && (
        <Text variant="caption" color="muted">
          {note}
        </Text>
      )
    )}
  </View>
);

export const FormHeading = ({
  title,
  subtitle,
  step,
}: {
  title: string;
  subtitle?: string;
  step?: { current: number; total: number };
}) => (
  <View style={styles.formHeading}>
    {step && (
      <View style={styles.steps}>
        <StepBar {...step} />
      </View>
    )}
    <Text variant="titleLg" accessibilityRole="header">
      {title}
    </Text>
    {!!subtitle && (
      <Text variant="body" color="muted">
        {subtitle}
      </Text>
    )}
  </View>
);

export function StackLayout({ children }: { children?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        gestureEnabled: true,
        gestureDirection: "horizontal",
        contentStyle: { backgroundColor: colors.sand },
      }}
    >
      {children}
    </Stack>
  );
}

export const WithPaystack = ({ children }: { children: React.ReactNode }) => (
  <PaystackProvider
    publicKey={PAYSTACK_PUBLIC_KEY}
    currency="NGN"
    defaultChannels={["card", "bank", "ussd", "qr"]}
  >
    {children}
  </PaystackProvider>
);

export function AsyncState({
  loading,
  skeleton,
  error,
  onRetry,
  offline,
  empty,
  emptyCard = true,
  emptyProps,
  children,
}: {
  loading?: boolean;
  skeleton?: React.ReactNode;
  error?: string | null;
  onRetry?: () => void;
  offline?: boolean;
  empty?: boolean;
  emptyCard?: boolean;
  emptyProps?: {
    icon: IconName;
    tone?: Tone;
    title: string;
    message?: string;
    action?: { label: string; onPress: () => void };
  };
  children?: React.ReactNode;
}) {
  if (loading) return <>{skeleton ?? <Skeleton height={120} borderRadius={radius.card} />}</>;
  if (error) return <LoadError message={error} onRetry={onRetry} />;
  return (
    <>
      {offline && <OfflineNote />}
      {empty && emptyProps ? (
        emptyCard ? (
          <Card padded={false}>
            <EmptyState {...emptyProps} />
          </Card>
        ) : (
          <EmptyState {...emptyProps} />
        )
      ) : (
        children
      )}
    </>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingHorizontal: spacing[4], gap: spacing[6] },
  bottomBar: { paddingTop: spacing[4], paddingHorizontal: spacing[4] },
  topBar: { minHeight: 72, paddingHorizontal: spacing[4], paddingVertical: 14 },
  topSide: { minWidth: size.touchMin },
  tabTitle: {
    alignItems: "flex-end",
    paddingHorizontal: spacing[5],
    paddingTop: spacing[6],
    paddingBottom: spacing[4],
  },
  link: { minHeight: 28 },
  formHeading: { gap: 6, paddingHorizontal: spacing[2] },
  steps: { marginBottom: spacing[3] },
});
