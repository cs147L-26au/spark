import { StyleSheet, Text, View } from "react-native";
import { Icon } from "./Icon";
import { checkinColors, font, radius, spacing } from "../../theme";

/**
 * Live update from the other phone during a meetup ("Alex found you! Say hi.").
 * Announced to screen readers as it changes.
 */
export function LiveStatus({ text, highlight = false }: { text?: string; highlight?: boolean }) {
  if (!text) return null;
  return (
    <View
      style={[styles.pill, highlight && styles.highlight]}
      accessibilityLiveRegion="polite"
      accessibilityRole="text"
    >
      <Icon name="sparkle" size={14} color={checkinColors.ink} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: checkinColors.tint,
  },
  highlight: { backgroundColor: checkinColors.accent },
  text: { ...font.caption, color: checkinColors.ink, flexShrink: 1 },
});
