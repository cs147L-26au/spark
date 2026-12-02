import { Text, StyleSheet, ActivityIndicator, type StyleProp, type ViewStyle } from "react-native";
import { Bounceable } from "./Bounceable";
import { Icon, type IconName } from "./Icon";
import { colors, font, radius, spacing } from "../theme";

type Props = {
  label: string;
  accessibilityLabel?: string;
  selected?: boolean;
  trailingIcon?: IconName;
  onPress?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  loading?: boolean;
  /** "compact" is 36 px tall with caption-size text (e.g. "See more" links). */
  size?: "default" | "compact";
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  accessibilityLabel = label,
  selected,
  trailingIcon,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  size = "default",
  style,
}: Props) {
  const isPrimary = variant === "primary";
  const isDisabled = disabled || loading;
  const labelColor = isPrimary ? colors.textOnPrimary : colors.text;

  return (
    <Bounceable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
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
        <>
          <Text style={[styles.label, size === "compact" && styles.labelCompact, { color: labelColor }]}>
            {label}
          </Text>
          {trailingIcon && <Icon name={trailingIcon} size={16} color={labelColor} />}
        </>
      )}
    </Bounceable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    flexDirection: "row",
    gap: spacing.xs,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  compact: { minHeight: 36, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  primary: { backgroundColor: colors.primary },
  secondary: {
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  disabled: { backgroundColor: "#B9C2DA" },
  label: { fontSize: 16, fontWeight: "700", textAlign: "center", flexShrink: 1 },
  labelCompact: { fontSize: font.caption.fontSize, fontWeight: "600" },
});
