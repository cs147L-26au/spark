import { View, Text, StyleSheet } from "react-native";
import Slider from "@react-native-community/slider";
import { colors } from "../theme";

/**
 * A labeled, stepped slider for the onboarding preference questions.
 * The thumb snaps to one of the discrete options; labels sit under the track.
 */
export function PreferenceSlider({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
}) {
  const max = options.length - 1;

  return (
    <View style={styles.wrap}>
      <Text style={styles.question}>{label}</Text>

      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={max}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor={colors.primary}
        maximumTrackTintColor="rgba(20,20,20,0.14)"
        thumbTintColor={colors.primary}
      />

      <View style={styles.labels}>
        {options.map((opt, i) => (
          <Text
            key={opt}
            style={[
              styles.label,
              i === 0 && styles.labelStart,
              i === max && styles.labelEnd,
              i === Math.round(value) && styles.labelActive,
            ]}
          >
            {opt}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  question: { fontSize: 15, fontWeight: "600", color: colors.text },
  slider: { width: "100%", height: 40 },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: -2,
    paddingHorizontal: 2,
  },
  label: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "500",
    textAlign: "center",
  },
  labelStart: { textAlign: "left" },
  labelEnd: { textAlign: "right" },
  labelActive: { color: colors.primary, fontWeight: "700" },
});
