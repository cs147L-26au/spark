import { StyleSheet, Text, View } from "react-native";
import { dangerColors, radius, spacing } from "../theme";
import { Icon } from "./Icon";

/**
 * Inline error under a text field. Not a toast: it stays until the user fixes
 * the field. Render it only while the error applies.
 */
export function FieldError({ message }: { message: string }) {
  return (
    <View style={styles.box} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Icon name="info" size={16} color={dangerColors.text} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: dangerColors.tint,
  },
  text: { flex: 1, fontSize: 14, fontWeight: "600", color: dangerColors.text },
});
