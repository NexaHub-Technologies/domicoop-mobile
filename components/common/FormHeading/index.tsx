import React from "react";
import { StyleSheet, View } from "react-native";
import { spacing } from "@/constants/theme";
import { StepBar } from "@/components/common/StepBar";
import { Text } from "@/components/common/Text";

interface FormHeadingProps {
  title: string;
  subtitle?: string;
  /** Adds the step bar above the title. Steps count from 1. */
  step?: { current: number; total: number };
}

/** The big heading at the top of a form or a step. */
export const FormHeading: React.FC<FormHeadingProps> = ({ title, subtitle, step }) => (
  <View style={styles.container}>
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

const styles = StyleSheet.create({
  container: { gap: 6, paddingHorizontal: spacing[2] },
  steps: { marginBottom: spacing[3] },
});
