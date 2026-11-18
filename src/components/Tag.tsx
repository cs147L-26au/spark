import { View, Text, StyleSheet } from "react-native";
import { colors, radius } from "../theme";
import type { SpaceTagTone } from "../data/spaces";

const TONES: Record<SpaceTagTone, { bg: string; fg: string }> = {
  blue: { bg: colors.tagBlueBg, fg: colors.tagBlueText },
  yellow: { bg: colors.tagYellowBg, fg: colors.tagYellowText },
  green: { bg: colors.tagGreenBg, fg: colors.tagGreenText },
};

export function Tag({ label, tone = "blue" }: { label: string; tone?: SpaceTagTone }) {
  const c = TONES[tone];
  return (
    <View style={[styles.tag, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  text: { fontSize: 12, fontWeight: "600" },
});
