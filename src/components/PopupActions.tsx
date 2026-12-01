import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { spacing } from "../theme";

/**
 * Button row at the bottom of every popup. Always right-aligned, so the
 * confirming action sits in the lower right corner. Order children
 * least → most important (e.g. Cancel, then Save): the confirm goes last.
 */
export function PopupActions({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
