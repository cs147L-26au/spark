import { Text, StyleSheet } from "react-native";
import { Bounceable } from "./Bounceable";
import { colors, radius } from "../theme";

/** A selectable interest tile shown in the onboarding grid. */
export function InterestCard({
  icon,
  label,
  selected,
  onPress,
}: {
  icon: string;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Bounceable
      onPress={onPress}
      scaleTo={0.93}
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Bounceable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    aspectRatio: 1.15,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  icon: { fontSize: 28 },
  label: { fontSize: 14, fontWeight: "600", color: colors.text },
  labelSelected: { color: colors.primaryDark },
});
