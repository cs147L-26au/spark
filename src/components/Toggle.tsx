import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet } from "react-native";
import { toggleColors } from "../theme";

// Geometry from the Figma "Toggle" component: 52×32 track, 24px thumb inset 4px,
// 2px primary outline when on.
const TRACK_W = 52;
const TRACK_H = 32;
const THUMB = 24;
const INSET = 4;
const BORDER = 2;
const TRAVEL = TRACK_W - THUMB - INSET * 2; // 20

/**
 * Binary on/off switch matching the Figma "Toggle". Off: grey track + thumb.
 * On: white track, primary-blue outline + thumb. The thumb slides and colors
 * cross-fade between states.
 */
export function Toggle({
  value,
  onValueChange,
  accessibilityLabel,
}: {
  value: boolean;
  onValueChange: (next: boolean) => void;
  accessibilityLabel?: string;
}) {
  const progress = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: value ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      // Colors can't use the native driver; this is a tiny view, so JS is fine.
      useNativeDriver: false,
    }).start();
  }, [value, progress]);

  const trackColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [toggleColors.offTrack, toggleColors.onTrack],
  });
  const borderColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [toggleColors.offTrack, toggleColors.on],
  });
  const thumbColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [toggleColors.offThumb, toggleColors.on],
  });
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, TRAVEL] });

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      hitSlop={12}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={[styles.track, { backgroundColor: trackColor, borderColor }]}>
        <Animated.View
          style={[styles.thumb, { backgroundColor: thumbColor, transform: [{ translateX }] }]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    borderWidth: BORDER,
  },
  thumb: {
    position: "absolute",
    // Positioned inside the border box, so subtract the border from the inset.
    left: INSET - BORDER,
    top: INSET - BORDER,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
  },
});
