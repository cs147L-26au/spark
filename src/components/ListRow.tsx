import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { Icon, type IconName } from "./Icon";
import { colors, radius, spacing } from "../theme";

/** Bordered card that groups ListRows (dividers between rows). */
export function ListCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/**
 * One row in a ListCard: optional leading icon, label (+ optional subtitle),
 * and a trailing chevron when tappable, or a custom `right` element.
 */
export function ListRow({
  icon,
  leading,
  label,
  subtitle,
  onPress,
  right,
  first = false,
  color,
  chevron = true,
}: {
  icon?: IconName;
  /** Custom leading element (e.g. an avatar), shown where the icon goes. */
  leading?: ReactNode;
  label: string;
  subtitle?: string;
  onPress?: () => void;
  right?: ReactNode;
  /** First row in its card (no top divider). */
  first?: boolean;
  /** Overrides icon + label color (e.g. danger). */
  color?: string;
  /** Show the trailing chevron on tappable rows (default true). */
  chevron?: boolean;
}) {
  const content = (
    <>
      {leading ?? (icon ? <Icon name={icon} size={22} color={color} /> : null)}
      <View style={styles.text}>
        <Text style={[styles.label, color ? { color } : null]}>{label}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right ?? (onPress && chevron ? <Icon name="chevron-right" size={20} color={colors.textMuted} /> : null)}
    </>
  );
  const style = [styles.row, !first && styles.divider];
  return onPress ? (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [...style, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={style}>{content}</View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 52,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  pressed: { backgroundColor: colors.surface },
  text: { flex: 1, gap: 2 },
  label: { fontSize: 15, fontWeight: "600", color: colors.text },
  subtitle: { fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
});
