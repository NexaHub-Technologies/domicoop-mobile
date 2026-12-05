import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { Icon, type IconName } from "@/components/common/Icon";
import { KenteStripe } from "@/components/common/KenteStripe";

/** A large ochre tile with a woven edge. */
export const MotifTile: React.FC<{ icon: IconName }> = ({ icon }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.tile, { backgroundColor: colors.ochreTint }]}>
      <View style={styles.icon}>
        <Icon name={icon} size={40} color="ochreText" />
      </View>
      <KenteStripe height={10} />
    </View>
  );
};

const styles = StyleSheet.create({
  tile: { width: 88, height: 88, borderRadius: 28, overflow: "hidden" },
  icon: { flex: 1, alignItems: "center", justifyContent: "center" },
});
