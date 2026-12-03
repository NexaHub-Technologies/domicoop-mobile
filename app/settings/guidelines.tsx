import React, { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing } from "@/constants/theme";
import { Card } from "@/components/common/Card";
import { TONES, type Tone } from "@/components/common/IconTile";
import { KenteStripe } from "@/components/common/KenteStripe";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { AgreeFooter } from "@/components/settings/AgreeFooter";
import {
  GUIDELINE_SECTIONS,
  GUIDELINES_OFFICE_ADDRESS,
  type Guideline,
} from "@/constants/guidelines";

const TONE_ORDER: Tone[] = ["primary", "terracotta", "kola", "ochre"];

export default function GuidelinesScreen() {
  const router = useRouter();
  const { context } = useLocalSearchParams<{ context?: string }>();
  const { colors } = useTheme();
  const isOnboarding = context === "onboarding";
  const [agreed, setAgreed] = useState(false);

  // Where each section starts, so its chip can jump to it.
  const scrollRef = useRef<ScrollViewInstance>(null);
  const listTop = useRef(0);
  const sectionTops = useRef<Record<number, number>>({});
  const [current, setCurrent] = useState(GUIDELINE_SECTIONS[0].id);

  const jumpTo = (id: number) => {
    setCurrent(id);
    scrollRef.current?.scrollTo({
      y: Math.max(0, listTop.current + (sectionTops.current[id] ?? 0) - spacing[3]),
      animated: true,
    });
  };

  return (
    <Screen
      scrollRef={scrollRef}
      header={
        <>
          <TopBar title="Cooperative guidelines" onBack={() => router.back()} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chips}
            contentContainerStyle={styles.chipsContent}
          >
            {GUIDELINE_SECTIONS.map((section) => {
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
        </>
      }
      footer={
        isOnboarding ? (
          <AgreeFooter
            label="I have read and agree to the cooperative guidelines"
            agreed={agreed}
            onChange={setAgreed}
            // Onboarding continues to the prospectus, which completes it.
            onContinue={() => router.push("/settings/prospectus?context=onboarding")}
          />
        ) : undefined
      }
    >
      <View style={[styles.hero, { backgroundColor: colors.primary }]}>
        <View style={styles.heroText}>
          <Text variant="eyebrow" color="onPrimaryMuted">
            Dominion Co-operative Society
          </Text>
          <Text variant="titleMd" color="onPrimary">
            Your Cooperative. Your Growth. Your Future.
          </Text>
          <Text variant="label" weight="regular" color="onPrimaryMuted">
            Please read these carefully, especially the payment rules.
          </Text>
          <Text variant="label" weight="regular" color="onPrimaryMuted">
            Our office: {GUIDELINES_OFFICE_ADDRESS}
          </Text>
        </View>
        <KenteStripe />
      </View>

      <View
        style={styles.sections}
        onLayout={(event) => {
          listTop.current = event.nativeEvent.layout.y;
        }}
      >
        {GUIDELINE_SECTIONS.map((section) => (
          <View
            key={section.id}
            style={styles.section}
            onLayout={(event) => {
              sectionTops.current[section.id] = event.nativeEvent.layout.y;
            }}
          >
            <Text variant="titleSm" accessibilityRole="header" style={styles.sectionTitle}>
              {section.id}. {section.title}
            </Text>
            {section.data.map((rule, index) => (
              <Rule key={rule.id} rule={rule} tone={TONE_ORDER[index % TONE_ORDER.length]} />
            ))}
          </View>
        ))}
      </View>
    </Screen>
  );
}

const Rule: React.FC<{ rule: Guideline; tone: Tone }> = ({ rule, tone }) => {
  const { colors } = useTheme();
  return (
    <Card style={styles.rule}>
      <View style={[styles.number, { backgroundColor: colors[TONES[tone].fill] }]}>
        <Text variant="label" weight="bold" color={TONES[tone].text} maxFontSizeMultiplier={1.1}>
          {rule.id}
        </Text>
      </View>
      <View style={styles.ruleText}>
        <Text variant="bodyLg" weight="semibold">
          {rule.title}
        </Text>
        <Text variant="label" weight="regular" color="muted" style={styles.ruleBody}>
          {rule.text}
        </Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  chips: { flexGrow: 0, marginBottom: spacing[3] },
  chipsContent: { paddingHorizontal: spacing[4], gap: spacing[2] },
  chip: {
    minHeight: size.touchMin,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  hero: { borderRadius: radius.hero, overflow: "hidden" },
  heroText: { padding: spacing[5], gap: spacing[2] },
  sections: { gap: spacing[6] },
  section: { gap: 10 },
  sectionTitle: { paddingHorizontal: spacing[1] },
  rule: { flexDirection: "row", gap: 14, paddingVertical: 14 },
  number: {
    minWidth: 34,
    height: 30,
    paddingHorizontal: 5,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  ruleText: { flex: 1, gap: 3 },
  ruleBody: { lineHeight: 20 },
});
