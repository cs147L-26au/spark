import { View, Text, StyleSheet } from "react-native";
import { colors, radius } from "../theme";

/** Thin onboarding progress bar with an optional "Step X of Y" caption. */
export function ProgressBar({
  step,
  total,
  showLabel = true,
}: {
  step: number;
  total: number;
  showLabel?: boolean;
}) {
  const pct = Math.max(0, Math.min(1, step / total));
  return (
    <View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%` }]} />
      </View>
      {showLabel && (
        <Text style={styles.label}>
          Step {step} of {total}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  label: {
    marginTop: 8,
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "500",
  },
});
