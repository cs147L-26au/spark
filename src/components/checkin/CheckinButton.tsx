import { ActivityIndicator, StyleSheet, Text, type ViewStyle } from "react-native";
import { Bounceable } from "../Bounceable";
import { checkinColors, radius, spacing } from "../../theme";

/**
 * Button in the complex-flow Figma colors (same `radius.md` corners as `Button`): filled royal for primary,
 * white with a royal outline + label for secondary, light grey when disabled.
 * Same props as the shared `Button`, so it is a drop-in swap in this lane.
 * Springs down on press (`Bounceable`), like every other button in the app.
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
    <Bounceable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}
      style={[
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        disabled && styles.disabled,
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
    </Bounceable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.md,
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
  label: { fontSize: 16, fontWeight: "700" },
  labelPrimary: { color: checkinColors.textOnPrimary },
  labelSecondary: { color: checkinColors.link },
  // Figma uses white-on-#F1F1F1 here; subtle grey keeps the disabled label legible.
  labelDisabled: { color: checkinColors.textSubtle },
});
