import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { colors, shadow, toastStyle } from "../theme";

/** Transient message that fades in at the bottom (above the tab bar) and auto-dismisses. */
export function Toast({
  message,
  visible,
  onHide,
  bottomOffset = 12,
}: {
  message: string;
  visible: boolean;
  onHide: () => void;
  /** Distance from the bottom of the screen (e.g. to clear the floating tab bar). */
  bottomOffset?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    Animated.timing(opacity, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start();
    const t = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start(() => onHide());
    }, 2200);
    return () => clearTimeout(t);
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.toast, { opacity, bottom: bottomOffset }]} pointerEvents="none">
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    left: 16,
    right: 16,
    backgroundColor: colors.text,
    borderRadius: toastStyle.radius,
    paddingVertical: toastStyle.paddingVertical,
    paddingHorizontal: toastStyle.paddingHorizontal,
    zIndex: 100,
    ...shadow.card,
  },
  text: { color: "#fff", fontSize: 13, fontWeight: "500", textAlign: "center" },
});
