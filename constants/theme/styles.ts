import { StyleSheet } from "react-native";
import { radius, spacing } from "./layout";

export const sharedStyles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  row: { flexDirection: "row" },
  rowCenter: { flexDirection: "row", alignItems: "center" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowBaseline: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  center: { alignItems: "center", justifyContent: "center" },
  alignCenter: { alignItems: "center" },
  alignEnd: { alignItems: "flex-end" },
  selfCenter: { alignSelf: "center" },
  selfStart: { alignSelf: "flex-start" },
  end: { justifyContent: "flex-end" },
  wrap: { flexWrap: "wrap" },
  fullWidth: { width: "100%" },
  hidden: { overflow: "hidden" },
  borderTop: { borderTopWidth: 1 },
  pill: { borderRadius: radius.pill },
  gap1: { gap: spacing[1] },
  gap2: { gap: spacing[2] },
  gap3: { gap: spacing[3] },
  gap4: { gap: spacing[4] },
  pressed: { opacity: 0.72 },
  pressedSoft: { opacity: 0.85 },
  disabled: { opacity: 0.45 },
});
