import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { Card } from "@/components/common/Card";

interface ListCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** A card of rows with a line between each one. */
export const ListCard: React.FC<ListCardProps> = ({ children, style }) => {
  const { colors } = useTheme();
  const rows = React.Children.toArray(children);
  return (
    <Card padded={false} style={style}>
      {rows.map((row, index) => (
        <View key={index} style={index > 0 && [styles.divided, { borderTopColor: colors.divider }]}>
          {row}
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({ divided: { borderTopWidth: 1 } });
