import { useRef } from "react";
import {
  Animated,
  GestureResponderEvent,
  Pressable,
  StyleProp,
  ViewStyle,
} from "react-native";
import { useReduceMotion } from "./useReduceMotion";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * A press target that springs down slightly while held — the tactile, "squishy"
 * feedback you feel in apps like Duolingo. Built on React Native's built-in
 * Animated (native driver, transform only), so it's cheap and Expo Go-safe.
 * Drop-in for a Pressable: it's a single box, so pass the full visual `style`.
 * Under Reduce Motion the scale is skipped and it behaves like a plain button.
 */
export function Bounceable({
  children,
  style,
  onPress,
  onLongPress,
  disabled = false,
  scaleTo = 0.96,
  hitSlop = 8,
  accessibilityRole = "button",
  accessibilityLabel,
  accessibilityState,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: (e: GestureResponderEvent) => void;
  onLongPress?: (e: GestureResponderEvent) => void;
  disabled?: boolean;
  /** How far to shrink on press-in (1 = none). */
  scaleTo?: number;
  hitSlop?: number;
  accessibilityRole?: "button" | "link" | "none";
  accessibilityLabel?: string;
  accessibilityState?: { disabled?: boolean; selected?: boolean };
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const reduce = useReduceMotion();

  const springTo = (value: number) =>
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      hitSlop={hitSlop}
      onPressIn={() => {
        if (!reduce && !disabled) springTo(scaleTo);
      }}
      onPressOut={() => {
        if (!reduce) springTo(1);
      }}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, ...accessibilityState }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}
