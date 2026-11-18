import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from "react-native";
import { checkinColors, radius, spacing } from "../../theme";

/**
 * Pill button in the complex-flow Figma colors: filled royal for primary,
 * white with a royal outline + label for secondary, light grey when disabled.
 * Same props as the shared `Button`, so it is a drop-in swap in this lane.
 */
export function CheckinButton({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}) {
  const isPrimary = variant === "primary";
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        disabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? checkinColors.textOnPrimary : checkinColors.link} />
      ) : (
        <Text style={[styles.label, disabled ? styles.labelDisabled : isPrimary ? styles.labelPrimary : styles.labelSecondary]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  primary: { backgroundColor: checkinColors.primary },
  secondary: {
    backgroundColor: checkinColors.textOnPrimary,
    borderWidth: 1.5,
    borderColor: checkinColors.link,
  },
  disabled: { backgroundColor: checkinColors.subtle, borderColor: checkinColors.subtle },
  pressed: { opacity: 0.85 },
  label: { fontSize: 16, fontWeight: "700" },
  labelPrimary: { color: checkinColors.textOnPrimary },
  labelSecondary: { color: checkinColors.link },
  // Figma uses white-on-#F1F1F1 here; subtle grey keeps the disabled label legible.
  labelDisabled: { color: checkinColors.textSubtle },
});
