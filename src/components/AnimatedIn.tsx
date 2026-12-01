import { useEffect, useRef } from "react";
import { Animated, Easing, StyleProp, ViewStyle } from "react-native";
import { useReduceMotion } from "./useReduceMotion";

/**
 * Fades + lifts its children into place on mount. Pass `index` for a staggered
 * cascade down a list. Built on built-in Animated (native driver), so it's
 * Expo Go-safe. Under Reduce Motion the children simply appear, fully visible.
 */
export function AnimatedIn({
  children,
  index = 0,
  offsetY = 12,
  duration = 360,
  style,
}: {
  children: React.ReactNode;
  /** Position in a list — scales the start delay for a cascade. */
  index?: number;
  /** How far below its resting spot it starts. */
  offsetY?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReduceMotion();
  const p = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduce) {
      p.setValue(1);
      return;
    }
    // Cap the stagger so items far down the list don't wait too long.
    const delay = Math.min(index, 8) * 55;
    const anim = Animated.timing(p, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [reduce, index, duration, p]);

  const translateY = p.interpolate({ inputRange: [0, 1], outputRange: [offsetY, 0] });

  return (
    <Animated.View style={[style, { opacity: p, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}
