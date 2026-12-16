import React, { useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { spacing } from "@/constants/theme";
import { Icon } from "@/components/common/Icon";
import { IconTile } from "@/components/common/IconTile";
import { ListCard } from "@/components/common/ListCard";
import { Text } from "@/components/common/Text";
import type { FAQ } from "@/constants/support";

/** Questions that open to show their answers, one at a time. */
export const FAQAccordion: React.FC<{ faqs: FAQ[] }> = ({ faqs }) => {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const toggle = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <ListCard>
      {faqs.map((faq) => (
        <Question
          key={faq.id}
          faq={faq}
          isOpen={faq.id === openId}
          onToggle={() => toggle(faq.id)}
        />
      ))}
    </ListCard>
  );
};

interface QuestionProps {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
}

const Question: React.FC<QuestionProps> = ({ faq, isOpen, onToggle }) => {
  const { colors } = useTheme();
  return (
    <View style={isOpen && { backgroundColor: colors.sand }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={onToggle}
        style={styles.head}
      >
        <IconTile icon={faq.icon} tone={faq.tone} size={36} iconSize={18} />
        <Text variant="bodyLg" weight="semibold" style={styles.question}>
          {faq.question}
        </Text>
        <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={18} color="iconMuted" />
      </Pressable>
      {isOpen && (
        <Text variant="body" color="inkSoft" style={styles.answer}>
          {faq.answer}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 60,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  question: { flex: 1 },
  answer: { paddingLeft: 64, paddingRight: spacing[4], paddingBottom: spacing[4] },
});
