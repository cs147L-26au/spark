import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable } from "react-native";
import { Icon } from "./Icon";

/**
 * Heart save toggle, following the Figma heart component's three states:
 * outline (not saved) → light-blue fill while pressing → solid blue (saved).
 * Toggling swaps the icon instantly and gives it a quick, small spring.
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
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    // Don't animate on mount, only when the saved state changes.
    if (first.current) {
      first.current = false;
      return;
    }
    scale.setValue(1);
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.12,
        duration: 90,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(scale, { toValue: 1, speed: 28, bounciness: 8, useNativeDriver: true }),
    ]).start();
  }, [active, scale]);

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
        <Animated.View style={{ transform: [{ scale }] }}>
          <Icon
            name={active ? "heart-pressed" : pressed ? "heart-hover" : "heart"}
            size={size}
          />
        </Animated.View>
      )}
    </Pressable>
  );
}
