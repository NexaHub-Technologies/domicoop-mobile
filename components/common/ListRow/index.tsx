import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { spacing } from "@/constants/theme";
import { Icon, type IconName } from "@/components/common/Icon";
import { IconTile, type Tone } from "@/components/common/IconTile";
import { Text } from "@/components/common/Text";

interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: IconName;
  iconTone?: Tone;
  /** Shown on the left instead of an icon tile. */
  leading?: React.ReactNode;
  /** Shown on the right. A string is drawn in strong text. */
  trailing?: React.ReactNode;
  /** A chevron shows when the row can be tapped. Set false to hide it. */
  chevron?: boolean;
  onPress?: () => void;
  /** Draws the title in terracotta, for an action that deletes or signs out. */
  destructive?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}

/** One line in a list. Put rows inside a ListCard, which draws the dividers. */
export const ListRow: React.FC<ListRowProps> = ({
  title,
  subtitle,
  icon,
  iconTone = "primary",
  leading,
  trailing,
  chevron,
  onPress,
  destructive = false,
  disabled = false,
  accessibilityLabel,
}) => {
  const content = (
    <>
      {leading ?? (icon && <IconTile icon={icon} tone={destructive ? "terracotta" : iconTone} />)}
      <View style={styles.text}>
        <Text variant="body" weight="semibold" color={destructive ? "terracottaText" : "ink"}>
          {title}
        </Text>
        {!!subtitle && (
          <Text variant="caption" color="muted">
            {subtitle}
          </Text>
        )}
      </View>
      {typeof trailing === "string" ? (
        <Text variant="body" weight="semibold" align="right" style={styles.value}>
          {trailing}
        </Text>
      ) : (
        trailing
      )}
      {(chevron ?? Boolean(onPress)) && <Icon name="chevron-right" size={18} color="iconMuted" />}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.row} accessibilityLabel={accessibilityLabel}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, disabled && styles.disabled]}
    >
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 64,
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
  },
  text: { flex: 1, gap: 2 },
  value: { maxWidth: "55%" },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.45 },
});
