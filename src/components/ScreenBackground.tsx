import { StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";

/**
 * Full-screen radial gradient from the Figma "screen background" (1081:3142):
 * white center fading to sky blue, then periwinkle at the edges, at 30% opacity.
 * Render it as the FIRST child of a screen's root view so it sits beneath
 * everything else (it ignores touches).
 */
export function ScreenBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 525 987" preserveAspectRatio="none">
        <Defs>
          <RadialGradient
            id="screenBg"
            gradientUnits="userSpaceOnUse"
            cx={0}
            cy={0}
            r={10}
            gradientTransform="matrix(44.4 62.6 -45.477 32.255 240 448.5)"
          >
            <Stop offset={0.43597} stopColor="#FFFFFF" stopOpacity={1} />
            <Stop offset={0.59058} stopColor="#BDE5FC" stopOpacity={1} />
            <Stop offset={0.74519} stopColor="#7ACBF9" stopOpacity={1} />
            <Stop offset={0.97115} stopColor="#95B1FF" stopOpacity={1} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill="url(#screenBg)" opacity={0.3} />
      </Svg>
    </View>
  );
}
