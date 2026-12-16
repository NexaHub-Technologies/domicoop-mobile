import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing } from "@/constants/theme";
import { MIN_CONTRIBUTION_AMOUNT } from "@/constants/contributions";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";
import { formatMoney, formatMonth } from "@/lib/utils/format";

/** A reminder that this month has no contribution yet. */
export const DuesNotice: React.FC<{ month: string }> = ({ month }) => {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <View
      style={[styles.box, { backgroundColor: colors.ochreTint, borderColor: colors.ochreLine }]}
    >
      <View style={[styles.tile, { backgroundColor: colors.ochre }]}>
        <Icon name="calendar" color="onOchre" />
      </View>
      <View style={styles.text}>
        <Text variant="body" weight="semibold">
          {formatMonth(month, { month: "long" })} dues unpaid
        </Text>
        <Text variant="caption" color="ochreText">
          Min. {formatMoney(MIN_CONTRIBUTION_AMOUNT)} this month
        </Text>
      </View>
      <Button
        title="Pay now"
        variant="night"
        size="sm"
        onPress={() => router.push("/transactions/add-contribution")}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  tile: {
    width: size.iconTile,
    height: size.iconTile,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { flex: 1, gap: 2 },
});
