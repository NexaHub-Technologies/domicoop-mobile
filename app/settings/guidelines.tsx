import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SectionList,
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
  GUIDELINE_SECTIONS,
  GUIDELINES_OFFICE_ADDRESS,
  type Guideline,
  type GuidelineSection,
} from "@/constants/guidelines";

export default function GuidelinesScreen() {
  const router = useRouter();
  const { context } = useLocalSearchParams<{ context?: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);

  const isOnboarding = context === "onboarding";
  const [agreed, setAgreed] = useState(false);

  const handleBack = () => {
    router.back();
  };

  const handleContinue = () => {
    // Onboarding continues to the prospectus, which completes it.
    router.push("/settings/prospectus?context=onboarding");
  };

  const renderGuideline = ({ item }: { item: Guideline }) => (
    <View style={styles.guidelineItem}>
      <View style={styles.numberBadge}>
        <Text style={styles.numberText}>{item.id}</Text>
      </View>
      <View style={styles.guidelineBody}>
        <Text style={styles.guidelineTitle}>{item.title}</Text>
        <Text style={styles.guidelineText}>{item.text}</Text>
      </View>
    </View>
  );

  const renderSectionHeader = ({
    section,
  }: {
    section: GuidelineSection;
  }) => (
    <Text style={styles.sectionTitle}>
      {section.id}. {section.title}
    </Text>
  );

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <Text style={styles.screenTitle}>Cooperative Guidelines</Text>
      <Text style={styles.introText}>
        Welcome to Dominion Cooperative Society.
      </Text>
      <Text style={styles.introSubtext}>
        Our Office: {GUIDELINES_OFFICE_ADDRESS}
      </Text>
      <Text style={styles.tagline}>
        Your Cooperative. Your Growth. Your Future.
      </Text>
      <Text style={styles.introSubtext}>
        Please read these guidelines carefully, especially the payment rules.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header with back button */}
      <View
        style={[
          styles.topHeader,
          { top: insets.top + theme.spacing.lg },
        ]}
      >
        <BackButton onPress={handleBack} />
      </View>

      {/* Guidelines List */}
      <SectionList
        sections={GUIDELINE_SECTIONS}
        renderItem={renderGuideline}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled={false}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={[
          styles.listContent,
          { paddingTop: insets.top + 72 },
        ]}
        showsVerticalScrollIndicator={false}
      />

      {/* Sticky Footer - only during onboarding */}
      {isOnboarding && (
        <View
          style={[
            styles.footer,
            { paddingBottom: insets.bottom + theme.spacing["2xl"] },
          ]}
        >
          {/* Checkbox */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setAgreed(!agreed)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && (
                <MaterialIcons
                  name="check"
                  size={16}
                  color={colors.onPrimary}
                />
              )}
            </View>
            <Text style={styles.checkboxLabel}>
              I have read and agree to the cooperative guidelines
            </Text>
          </TouchableOpacity>

          {/* Continue Button */}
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

const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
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
      marginBottom: theme.spacing.xl,
    },
    screenTitle: {
      ...typography.styles.screenTitle,
      color: colors.onSurface,
      marginBottom: theme.spacing.lg,
    },
    introText: {
      ...typography.styles.bodyText,
      fontSize: theme.typography.size.base,
      lineHeight:
        theme.typography.size.base * theme.typography.lineHeight.relaxed,
      color: colors.onSurfaceVariant,
      marginBottom: theme.spacing.base,
    },
    introSubtext: {
      ...typography.styles.bodyText,
      fontSize: theme.typography.size.sm,
      lineHeight:
        theme.typography.size.sm * theme.typography.lineHeight.relaxed,
      color: colors.onSurfaceVariant,
      marginBottom: theme.spacing.sm,
    },
    tagline: {
      ...typography.styles.bodyMedium,
      fontSize: theme.typography.size.sm,
      color: colors.primary,
      marginBottom: theme.spacing.sm,
    },
    sectionTitle: {
      ...typography.styles.cardTitle,
      color: colors.onSurface,
      marginTop: theme.spacing.lg,
      marginBottom: theme.spacing.base,
    },
    guidelineItem: {
      flexDirection: "row",
      backgroundColor: colors.surfaceContainer,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.base,
      gap: theme.spacing.base,
      alignItems: "flex-start",
    },
    numberBadge: {
      minWidth: 32,
      height: 28,
      paddingHorizontal: theme.spacing.xs,
      borderRadius: 14,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    numberText: {
      ...typography.styles.cardTitle,
      fontSize: theme.typography.size.xs,
      color: colors.onPrimary,
    },
    guidelineBody: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    guidelineTitle: {
      ...typography.styles.bodyMedium,
      fontSize: theme.typography.size.sm,
      color: colors.onSurface,
    },
    guidelineText: {
      ...typography.styles.bodyText,
      fontSize: theme.typography.size.sm,
      lineHeight:
        theme.typography.size.sm * theme.typography.lineHeight.relaxed,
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
