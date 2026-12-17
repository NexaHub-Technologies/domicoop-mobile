import React, { useRef, useState } from "react";
import { Pressable, StyleSheet, View, type ScrollViewInstance } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, size, spacing } from "@/constants/theme";
import { DetailRows, Icon, KenteStripe, OptionSheet, ProgressBar, Text } from "@/components/ui";
import { DocumentScreen } from "@/components/features/app";
import {
  PROSPECTUS_MOTTO,
  PROSPECTUS_OVERVIEW,
  PROSPECTUS_SECTIONS,
  PROSPECTUS_TAGLINE,
  PROSPECTUS_TITLE,
} from "@/constants/prospectus";
import { onboarding } from "@/lib/onboarding";
import { session } from "@/lib/session";

const PAGES = ["Cover", ...PROSPECTUS_SECTIONS.map((s) => `${s.id}. ${s.title}`)];
const CONTENTS = PAGES.map((label, i) => ({ value: String(i), label }));

const PageLink = ({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: "chevron-left" | "chevron-right";
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`${label} section`}
    onPress={onPress}
    hitSlop={spacing[2]}
    style={({ pressed }) => [S.rowCenter, styles.link, pressed && S.pressed]}
  >
    {icon === "chevron-left" && <Icon name={icon} size={16} color="primaryText" />}
    <Text variant="body" weight="semibold" color="primaryText">
      {label}
    </Text>
    {icon === "chevron-right" && <Icon name={icon} size={16} color="primaryText" />}
  </Pressable>
);

export default function ProspectusScreen() {
  const router = useRouter();
  const { context } = useLocalSearchParams<{ context?: string }>();
  const { colors } = useTheme();
  const [page, setPage] = useState(0);
  const [showContents, setShowContents] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);

  const goTo = (next: number) => {
    setPage(next);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleContinue = () => {
    onboarding.markGuidelinesSeen().catch(() => {});
    session.acknowledgeGuidelines().catch(() => {});
    router.push("/welcome");
  };

  return (
    <>
      <DocumentScreen
        title="Prospectus"
        scrollRef={scrollRef}
        contentStyle={{ paddingHorizontal: spacing[5] }}
        headerExtra={
          <View style={styles.head}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Contents. ${PAGES[page]}`}
              onPress={() => setShowContents(true)}
              style={({ pressed }) => [
                S.rowCenter,
                S.gap3,
                styles.contents,
                { backgroundColor: colors.surface, borderColor: colors.line },
                pressed && S.pressed,
              ]}
            >
              <Icon name="list" color="primaryText" />
              <View style={S.flex}>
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
        }
        hero={
          page === 0 ? (
            <>
              <View style={S.gap2}>
                <Text variant="titleXl" accessibilityRole="header">
                  {PROSPECTUS_TITLE}
                </Text>
                <Text variant="bodyLg" color="muted">
                  {PROSPECTUS_TAGLINE}
                </Text>
              </View>
              <View style={[S.hidden, { borderRadius: 3 }]}>
                <KenteStripe height={6} />
              </View>
              <DetailRows rows={PROSPECTUS_OVERVIEW} />
              <Text variant="titleSm" color="terracottaText" align="center">
                “{PROSPECTUS_MOTTO}”
              </Text>
            </>
          ) : undefined
        }
        blocks={page > 0 ? PROSPECTUS_SECTIONS[page - 1].blocks : undefined}
        after={
          <View style={S.rowBetween}>
            {page > 0 ? (
              <PageLink label="Back" icon="chevron-left" onPress={() => goTo(page - 1)} />
            ) : (
              <View />
            )}
            {page < PAGES.length - 1 && (
              <PageLink label="Next" icon="chevron-right" onPress={() => goTo(page + 1)} />
            )}
          </View>
        }
        agree={
          context === "onboarding"
            ? {
                label: "I have read and understood the cooperative prospectus",
                onContinue: handleContinue,
              }
            : undefined
        }
      />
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

const styles = StyleSheet.create({
  head: { paddingHorizontal: spacing[4], gap: 10, paddingBottom: spacing[4] },
  contents: {
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: radius.card,
    borderWidth: 1,
  },
  link: { gap: 6, minHeight: size.touchMin },
});
