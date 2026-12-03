import type { ViewStyle } from "react-native";
import { Button } from "../Button";

/**
 * The check-in flow's button. It renders the shared `Button` so primary and
 * secondary actions match the design system everywhere (52 px, `radius.md`,
 * filled royal primary, outline secondary). Kept as a named wrapper so the
 * check-in screens don't need to change their imports.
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
  return (
    <Button label={label} onPress={onPress} variant={variant} disabled={disabled} loading={loading} style={style} />
  );
}
