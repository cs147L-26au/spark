import { Text, StyleSheet, ActivityIndicator, ViewStyle } from "react-native";
import { Bounceable } from "./Bounceable";
import { colors, font, radius, spacing } from "../theme";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  loading?: boolean;
  /** "compact" is 36 px tall with caption-size text (e.g. "See more" links). */
  size?: "default" | "compact";
  style?: ViewStyle;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  size = "default",
  style,
}: Props) {
  const isPrimary = variant === "primary";
  const isDisabled = disabled || loading;

  return (
    <Bounceable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={label}
      style={[
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        size === "compact" && styles.compact,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.textOnPrimary : colors.primary} />
      ) : (
        <Text
          style={[styles.label, size === "compact" && styles.labelCompact, isPrimary ? styles.labelPrimary : styles.labelSecondary]}
        >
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
  compact: { height: 36, paddingHorizontal: spacing.md },
  primary: { backgroundColor: colors.primary },
  secondary: {
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  disabled: { backgroundColor: "#B9C2DA" },
  label: { fontSize: 16, fontWeight: "700" },
  labelCompact: { fontSize: font.caption.fontSize, fontWeight: "600" },
  labelPrimary: { color: colors.textOnPrimary },
  labelSecondary: { color: colors.text },
});
