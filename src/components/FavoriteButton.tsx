import { Pressable } from "react-native";
import { Icon } from "./Icon";

/**
 * Heart save toggle, following the Figma heart component's three states:
 * outline (not saved) → light-blue fill while pressing → solid blue (saved).
 */
export function FavoriteButton({
  active,
  onPress,
  size = 24,
  label,
}: {
  active: boolean;
  onPress: () => void;
  size?: number;
  /** Name of the thing being saved, for the accessibility label. */
  label?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={
        active ? `Remove ${label ?? "space"} from favorites` : `Save ${label ?? "space"} to favorites`
      }
    >
      {({ pressed }) => (
        <Icon
          name={active ? "heart-pressed" : pressed ? "heart-hover" : "heart"}
          size={size}
        />
      )}
    </Pressable>
  );
}
