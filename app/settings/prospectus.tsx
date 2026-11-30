import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { BackButton } from "@/components/auth/BackButton";
import { Button } from "@/components/common/Button";
import { useTheme } from "@/contexts/ThemeContext";
import type { lightColors } from "@/contexts/ThemeContext";
import { theme } from "@/styles/theme";
import { typography } from "@/constants/typography";
import {
  PROSPECTUS_MOTTO,
  PROSPECTUS_OVERVIEW,
  PROSPECTUS_SECTIONS,
  PROSPECTUS_TAGLINE,
  PROSPECTUS_TITLE,
  type ProspectusBlock,
} from "@/constants/prospectus";
import { onboarding } from "@/lib/onboarding";
import { session } from "@/lib/session";

export default function ProspectusScreen() {
  const router = useRouter();
  const { context } = useLocalSearchParams<{ context?: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);

  const isOnboarding = context === "onboarding";
  const [agreed, setAgreed] = useState(false);

  const handleContinue = () => {
    // Last step of first-run onboarding (guidelines → prospectus → welcome).
    onboarding.markGuidelinesSeen().catch(() => {});
    // Completing onboarding also satisfies the every-login guidelines gate,
    // so the very next sign-in doesn't immediately re-prompt.
    session.acknowledgeGuidelines().catch(() => {});
    router.push("/welcome");
  };

  const renderBlock = (block: ProspectusBlock, key: string) => {
    switch (block.type) {
      case "paragraph":
        return (
          <Text key={key} style={styles.paragraph}>
            {block.text}
          </Text>
        );
      case "bullets":
        return (
          <View key={key} style={styles.blockGroup}>
            {block.heading && (
              <Text style={styles.blockHeading}>{block.heading}</Text>
            )}
            {block.items.map((item, i) => (
              <View key={i} style={styles.bulletRow}>
                <View style={styles.bullet} />
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>
        );
      case "definitions":
        return (
          <View key={key} style={styles.blockGroup}>
            {block.items.map((item) => (
              <View key={item.term} style={styles.definition}>
                <Text style={styles.definitionTerm}>{item.term}</Text>
                <Text style={styles.definitionText}>{item.text}</Text>
              </View>
            ))}
          </View>
        );
      case "table":
        return (
          <View key={key} style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeaderRow]}>
              {block.columns.map((column) => (
                <Text key={column} style={[styles.tableCell, styles.tableHeader]}>
                  {column}
                </Text>
              ))}
            </View>
            {block.rows.map((row, r) => (
              <View
                key={r}
                style={[
                  styles.tableRow,
                  r < block.rows.length - 1 && styles.tableRowDivider,
                ]}
              >
                {row.map((cell, c) => (
                  <Text
                    key={c}
                    style={[styles.tableCell, c === 0 && styles.tableCellLead]}
                  >
                    {cell}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.topHeader, { top: insets.top + theme.spacing.lg }]}>
        <BackButton onPress={() => router.back()} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.listContent,
          { paddingTop: insets.top + 72 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerSection}>
          <Text style={styles.screenTitle}>{PROSPECTUS_TITLE}</Text>
          <Text style={styles.tagline}>{PROSPECTUS_TAGLINE}</Text>
          <View style={styles.overviewCard}>
            {PROSPECTUS_OVERVIEW.map((row) => (
              <View key={row.label} style={styles.overviewRow}>
                <Text style={styles.overviewLabel}>{row.label}</Text>
                <Text style={styles.overviewValue}>{row.value}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.motto}>“{PROSPECTUS_MOTTO}”</Text>
        </View>

        {PROSPECTUS_SECTIONS.map((section) => (
          <View key={section.id} style={styles.section}>
            <Text style={styles.sectionTitle}>
              {section.id}. {section.title}
            </Text>
            {section.blocks.map((block, i) =>
              renderBlock(block, `${section.id}-${i}`),
            )}
          </View>
        ))}
      </ScrollView>

      {isOnboarding && (
        <View
          style={[
            styles.footer,
            { paddingBottom: insets.bottom + theme.spacing["2xl"] },
          ]}
        >
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setAgreed(!agreed)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && (
                <MaterialIcons name="check" size={16} color={colors.onPrimary} />
              )}
            </View>
            <Text style={styles.checkboxLabel}>
              I have read and understood the cooperative prospectus
            </Text>
          </TouchableOpacity>

          <Button
            title="Continue"
            onPress={handleContinue}
            variant="primary"
            size="lg"
            fullWidth
            disabled={!agreed}
            icon="arrow-forward"
          />
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: typeof lightColors) => {
  const bodySm = {
    ...typography.styles.bodyText,
    fontSize: theme.typography.size.sm,
    lineHeight: theme.typography.size.sm * theme.typography.lineHeight.relaxed,
  };

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topHeader: {
      position: "absolute",
      left: theme.spacing.lg,
      right: theme.spacing.lg,
      zIndex: 10,
    },
    listContent: {
      paddingHorizontal: theme.spacing["2xl"],
      paddingBottom: theme.spacing.xl,
    },
    headerSection: {
      marginBottom: theme.spacing.lg,
    },
    screenTitle: {
      ...typography.styles.screenTitle,
      color: colors.onSurface,
      marginBottom: theme.spacing.sm,
    },
    tagline: {
      ...typography.styles.bodyMedium,
      fontSize: theme.typography.size.sm,
      color: colors.primary,
      marginBottom: theme.spacing.lg,
    },
    overviewCard: {
      backgroundColor: colors.surfaceContainer,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      gap: theme.spacing.base,
      marginBottom: theme.spacing.lg,
    },
    overviewRow: {
      gap: theme.spacing.xs,
    },
    overviewLabel: {
      ...typography.styles.caption,
      color: colors.onSurfaceVariant,
    },
    overviewValue: {
      ...bodySm,
      color: colors.onSurface,
    },
    motto: {
      ...bodySm,
      fontStyle: "italic",
      textAlign: "center",
      color: colors.onSurfaceVariant,
    },
    section: {
      marginBottom: theme.spacing.xl,
      gap: theme.spacing.base,
    },
    sectionTitle: {
      ...typography.styles.cardTitle,
      color: colors.onSurface,
    },
    paragraph: {
      ...bodySm,
      color: colors.onSurfaceVariant,
    },
    blockGroup: {
      gap: theme.spacing.sm,
    },
    blockHeading: {
      ...typography.styles.bodyMedium,
      fontSize: theme.typography.size.sm,
      color: colors.onSurface,
    },
    bulletRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.spacing.sm,
    },
    bullet: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginTop: 8,
      backgroundColor: colors.primary,
    },
    bulletText: {
      ...bodySm,
      flex: 1,
      color: colors.onSurfaceVariant,
    },
    definition: {
      backgroundColor: colors.surfaceContainer,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      gap: theme.spacing.xs,
    },
    definitionTerm: {
      ...typography.styles.bodyMedium,
      fontSize: theme.typography.size.sm,
      color: colors.onSurface,
    },
    definitionText: {
      ...bodySm,
      color: colors.onSurfaceVariant,
    },
    table: {
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.outlineVariant,
      overflow: "hidden",
    },
    tableRow: {
      flexDirection: "row",
    },
    tableHeaderRow: {
      backgroundColor: colors.surfaceContainer,
    },
    tableRowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.outlineVariant,
    },
    tableCell: {
      ...bodySm,
      flex: 1,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.sm,
      color: colors.onSurfaceVariant,
    },
    tableCellLead: {
      color: colors.onSurface,
    },
    tableHeader: {
      ...typography.styles.caption,
      color: colors.onSurface,
    },
    footer: {
      paddingHorizontal: theme.spacing["2xl"],
      paddingTop: theme.spacing.lg,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.outlineVariant,
    },
    checkboxRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: theme.spacing.lg,
      gap: theme.spacing.base,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: theme.borderRadius.sm,
      borderWidth: 2,
      borderColor: colors.outline,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.surfaceContainerLowest,
    },
    checkboxChecked: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    checkboxLabel: {
      flex: 1,
      ...typography.styles.bodyMedium,
      fontSize: theme.typography.size.sm,
      color: colors.onSurfaceVariant,
    },
  });
};
