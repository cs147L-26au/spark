import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { colors, radius, shadow } from "../theme";

/** Transient message that fades in at the bottom (above the tab bar) and auto-dismisses. */
export function Toast({
  message,
  visible,
  onHide,
}: {
  message: string;
  visible: boolean;
  onHide: () => void;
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
    <Animated.View style={[styles.toast, { opacity }]} pointerEvents="none">
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    bottom: 12,
    left: 16,
    right: 16,
    backgroundColor: colors.text,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    zIndex: 100,
    ...shadow.card,
  },
  text: { color: "#fff", fontSize: 13, fontWeight: "500", textAlign: "center" },
});
