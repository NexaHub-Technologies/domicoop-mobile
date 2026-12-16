import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing, type Palette } from "@/constants/theme";
import { Card } from "@/components/common/Card";
import { Text } from "@/components/common/Text";
import type { ProspectusBlock } from "@/constants/prospectus";

const BARS: (keyof Palette)[] = ["primary", "ochre", "kola", "terracotta"];

/** The text of one section of the prospectus. */
export const ProspectusBlocks: React.FC<{ blocks: ProspectusBlock[] }> = ({ blocks }) => (
  <>
    {blocks.map((block, index) => (
      // A section that is one short paragraph, such as the vision, is set large.
      <Block key={index} block={block} large={blocks.length === 1} />
    ))}
  </>
);

const Block: React.FC<{ block: ProspectusBlock; large: boolean }> = ({ block, large }) => {
  const { colors } = useTheme();

  switch (block.type) {
    case "paragraph":
      return large && block.text.length < 260 ? (
        <Text variant="titleMd">{block.text}</Text>
      ) : (
        <Text variant="bodyLg" color="inkSoft" style={styles.paragraph}>
          {block.text}
        </Text>
      );
    case "bullets":
      return (
        <View style={styles.group}>
          {block.heading && (
            <Text variant="eyebrow" weight="bold" color="terracottaText">
              {block.heading}
            </Text>
          )}
          {block.items.map((item, index) => (
            <View key={index} style={styles.bulletRow}>
              <View style={[styles.bullet, { backgroundColor: colors.ochre }]} />
              <Text variant="bodyLg" color="inkSoft" style={styles.flex}>
                {item}
              </Text>
            </View>
          ))}
        </View>
      );
    case "definitions":
      return (
        <View style={styles.group}>
          {block.items.map((item, index) => (
            <Card key={item.term} style={styles.definition}>
              <View style={[styles.bar, { backgroundColor: colors[BARS[index % BARS.length]] }]} />
              <View style={[styles.flex, styles.definitionText]}>
                <Text variant="bodyLg" weight="bold">
                  {item.term}
                </Text>
                <Text
                  variant="label"
                  weight="regular"
                  color="muted"
                  style={styles.small}
                  selectable
                >
                  {item.text}
                </Text>
              </View>
            </Card>
          ))}
        </View>
      );
    case "table":
      return (
        <Card padded={false}>
          <View style={[styles.tableRow, { backgroundColor: colors.surfaceSunken }]}>
            {block.columns.map((column) => (
              <Text
                key={column}
                variant="caption"
                weight="bold"
                color="inkSoft"
                style={styles.flex}
              >
                {column}
              </Text>
            ))}
          </View>
          {block.rows.map((row, rowIndex) => (
            <View
              key={rowIndex}
              style={[styles.tableRow, styles.divided, { borderTopColor: colors.divider }]}
            >
              {row.map((cell, index) => (
                <Text
                  key={index}
                  variant="body"
                  weight={index === 0 ? "semibold" : "regular"}
                  color={index === 0 ? "ink" : "inkSoft"}
                  style={styles.flex}
                >
                  {cell}
                </Text>
              ))}
            </View>
          ))}
        </Card>
      );
  }
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  paragraph: { lineHeight: 25 },
  group: { gap: spacing[3] },
  bulletRow: { flexDirection: "row", gap: spacing[3] },
  bullet: { width: 8, height: 8, marginTop: 8, borderRadius: radius.pill },
  definition: { flexDirection: "row", gap: 14, paddingVertical: 14 },
  definitionText: { gap: spacing[1] },
  bar: { width: 6, borderRadius: 3 },
  small: { lineHeight: 20 },
  tableRow: {
    flexDirection: "row",
    gap: spacing[2],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  divided: { borderTopWidth: 1 },
});
