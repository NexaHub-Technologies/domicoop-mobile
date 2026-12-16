import React from "react";
import { StyleSheet, View } from "react-native";
import { spacing } from "@/constants/theme";
import { Text } from "@/components/common/Text";

/** The headline and lead line on a sign-in screen. */
export const AuthHeading: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <View style={styles.container}>
    <Text variant="titleXl" accessibilityRole="header">
      {title}
    </Text>
    <Text variant="bodyLg" color="muted">
      {children}
    </Text>
  </View>
);

const styles = StyleSheet.create({ container: { gap: spacing[2] } });
