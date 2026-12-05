import React, { useRef, useState } from "react";
import { Pressable, StyleSheet, View, type ScrollViewInstance } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing } from "@/constants/theme";
import { DetailRows } from "@/components/common/DetailRows";
import { Icon } from "@/components/common/Icon";
import { KenteStripe } from "@/components/common/KenteStripe";
import { OptionSheet } from "@/components/common/OptionSheet";
import { ProgressBar } from "@/components/common/ProgressBar";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { AgreeFooter } from "@/components/settings/AgreeFooter";
import { ProspectusBlocks } from "@/components/settings/ProspectusBlocks";
import {
  PROSPECTUS_MOTTO,
  PROSPECTUS_OVERVIEW,
  PROSPECTUS_SECTIONS,
  PROSPECTUS_TAGLINE,
  PROSPECTUS_TITLE,
} from "@/constants/prospectus";
import { onboarding } from "@/lib/onboarding";
import { session } from "@/lib/session";

// Page 0 is the cover. The sections follow it, one to a page.
const PAGES = [
  "Cover",
  ...PROSPECTUS_SECTIONS.map((section) => `${section.id}. ${section.title}`),
];
const CONTENTS = PAGES.map((label, index) => ({ value: String(index), label }));

export default function ProspectusScreen() {
  const router = useRouter();
  const { context } = useLocalSearchParams<{ context?: string }>();
  const { colors } = useTheme();

  const isOnboarding = context === "onboarding";
  const [agreed, setAgreed] = useState(false);
  const [page, setPage] = useState(0);
  const [showContents, setShowContents] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);

  const goTo = (next: number) => {
    setPage(next);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleContinue = () => {
    // Last step of first-run onboarding (guidelines → prospectus → welcome).
    onboarding.markGuidelinesSeen().catch(() => {});
    // Completing onboarding also satisfies the every-login guidelines gate,
    // so the very next sign-in doesn't immediately re-prompt.
    session.acknowledgeGuidelines().catch(() => {});
    router.push("/welcome");
  };

  return (
    <>
      <Screen
        scrollRef={scrollRef}
        header={
          <>
            <TopBar title="Prospectus" onBack={() => router.back()} />
            <View style={styles.head}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Contents. ${PAGES[page]}`}
                onPress={() => setShowContents(true)}
                style={({ pressed }) => [
                  styles.contents,
                  { backgroundColor: colors.surface, borderColor: colors.line },
                  pressed && styles.pressed,
                ]}
              >
                <Icon name="list" color="primaryText" />
                <View style={styles.flex}>
                  <Text variant="caption" color="muted">
                    {page === 0 ? "Start here" : `Section ${page} of ${PAGES.length - 1}`}
                  </Text>
                  <Text variant="bodyLg" weight="semibold" numberOfLines={1}>
                    {PAGES[page]}
                  </Text>
                </View>
                <Text variant="label" color="primaryText">
                  Contents
                </Text>
              </Pressable>
              <ProgressBar
                progress={page / (PAGES.length - 1)}
                color="ochre"
                accessibilityLabel="How far you have read"
              />
            </View>
          </>
        }
        footer={
          isOnboarding ? (
            <AgreeFooter
              label="I have read and understood the cooperative prospectus"
              agreed={agreed}
              onChange={setAgreed}
              onContinue={handleContinue}
            />
          ) : undefined
        }
        contentStyle={styles.content}
      >
        {page === 0 ? (
          <>
            <View style={styles.cover}>
              <Text variant="titleXl" accessibilityRole="header">
                {PROSPECTUS_TITLE}
              </Text>
              <Text variant="bodyLg" color="muted">
                {PROSPECTUS_TAGLINE}
              </Text>
            </View>
            <View style={styles.stripe}>
              <KenteStripe height={6} />
            </View>
            <DetailRows rows={PROSPECTUS_OVERVIEW} />
            <Text variant="titleSm" color="terracottaText" align="center">
              “{PROSPECTUS_MOTTO}”
            </Text>
          </>
        ) : (
          <ProspectusBlocks blocks={PROSPECTUS_SECTIONS[page - 1].blocks} />
        )}

        <View style={styles.pager}>
          {page > 0 ? (
            <PageLink label="Back" icon="chevron-left" onPress={() => goTo(page - 1)} />
          ) : (
            <View />
          )}
          {page < PAGES.length - 1 && (
            <PageLink label="Next" icon="chevron-right" onPress={() => goTo(page + 1)} />
          )}
        </View>
      </Screen>

      <OptionSheet
        visible={showContents}
        title="Contents"
        options={CONTENTS}
        value={String(page)}
        onSelect={(value) => goTo(Number(value))}
        onClose={() => setShowContents(false)}
      />
    </>
  );
}

interface PageLinkProps {
  label: string;
  icon: "chevron-left" | "chevron-right";
  onPress: () => void;
}

const PageLink: React.FC<PageLinkProps> = ({ label, icon, onPress }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`${label} section`}
    onPress={onPress}
    hitSlop={spacing[2]}
    style={({ pressed }) => [styles.link, pressed && styles.pressed]}
  >
    {icon === "chevron-left" && <Icon name={icon} size={16} color="primaryText" />}
    <Text variant="body" weight="semibold" color="primaryText">
      {label}
    </Text>
    {icon === "chevron-right" && <Icon name={icon} size={16} color="primaryText" />}
  </Pressable>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { paddingHorizontal: spacing[4], gap: 10, paddingBottom: spacing[4] },
  contents: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: radius.card,
    borderWidth: 1,
  },
  content: { paddingHorizontal: spacing[5] },
  cover: { gap: spacing[2] },
  stripe: { borderRadius: 3, overflow: "hidden" },
  pager: { flexDirection: "row", justifyContent: "space-between" },
  link: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: size.touchMin },
  pressed: { opacity: 0.6 },
});
