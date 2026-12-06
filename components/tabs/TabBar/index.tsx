import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Icon, type IconName } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: "Home", icon: "house" },
  loans: { label: "Loans", icon: "credit-card" },
  contributions: { label: "Savings", icon: "wallet" },
  announcements: { label: "News", icon: "megaphone" },
  profile: { label: "Profile", icon: "user" },
};

export const TabBar: React.FC<BottomTabBarProps> = ({ state, emitter, navigateToTab }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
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

        const onPress = () => {
          const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={route.key}
            testID={`tab-${route.name}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={onPress}
            style={styles.tab}
          >
            <View
              style={[
                styles.tabContent,
                focused && { backgroundColor: colors.primaryTint },
              ]}
            >
              <View style={styles.pill}>
                <Icon name={tab.icon} color={tint} />
              </View>
              <Text
                variant="micro"
                weight={focused ? "bold" : "medium"}
                color={tint}
                maxFontSizeMultiplier={1.3}
                style={styles.label}
              >
                {tab.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: { flexDirection: "row", borderTopWidth: 1, paddingTop: spacing[2], paddingHorizontal: spacing[2] },
  tab: { flex: 1, alignItems: "center" },
  tabContent: {
    width: "100%",
    minHeight: 64,
    borderRadius: radius.button,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[1],
    paddingVertical: 6,
  },
  pill: { width: 52, height: 30, alignItems: "center", justifyContent: "center" },
  label: { letterSpacing: 0 },
});
