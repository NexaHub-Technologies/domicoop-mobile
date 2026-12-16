import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import type { IconName } from "@/components/common/Icon";
import { IconTile, type Tone } from "@/components/common/IconTile";
import { Text } from "@/components/common/Text";

interface EmptyStateProps {
  icon: IconName;
  tone?: Tone;
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void };
  style?: StyleProp<ViewStyle>;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  tone = "neutral",
  title,
  message,
  action,
  style,
}) => (
  <View style={[styles.container, style]}>
    <IconTile icon={icon} tone={tone} size={56} iconSize={24} />
    <View style={styles.text}>
      <Text variant="titleSm" align="center">
        {title}
      </Text>
      {!!message && (
        <Text variant="body" color="muted" align="center">
          {message}
        </Text>
      )}
    </View>
    {action && (
      <Button title={action.label} onPress={action.onPress} variant="secondary" size="sm" />
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing[4],
    paddingVertical: spacing[8],
    paddingHorizontal: spacing[6],
  },
  text: { alignItems: "center", gap: spacing[1] },
});
