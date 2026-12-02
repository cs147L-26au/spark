import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { searchCities, type CitySuggestion } from "../services/citySearch";
import { distanceMiles, type Coords } from "../services/location";
import { colors, radius, spacing } from "../theme";
import { TextField } from "./TextField";

/**
 * The location (city) input: a `TextField` with the onboarding dropdown of matching
 * places under it. Results nearest the user come first when `near` is known.
 * Use it for every city/location text field so they all behave the same.
 */
export function CitySearchField({
  value,
  onChangeText,
  onPick,
  near,
  label = "City",
  placeholder = "Which city are you in?",
}: {
  value: string;
  onChangeText: (text: string) => void;
  /** Called with the chosen suggestion (it carries real coordinates). */
  onPick?: (suggestion: CitySuggestion) => void;
  /** The user's location, to rank suggestions nearest first. */
  near?: Coords | null;
  label?: string;
  placeholder?: string;
}) {
  const [picked, setPicked] = useState<string | null>(value || null);
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [searching, setSearching] = useState(false);

  // Debounced search as the user types; skip once a suggestion is picked.
  useEffect(() => {
    if (picked === value) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      const results = await searchCities(value, controller.signal);
      if (controller.signal.aborted) return;
      setSuggestions(near
        ? [...results].sort((a, b) => distanceMiles(near, a.coords) - distanceMiles(near, b.coords))
        : results);
      setSearching(false);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
      setSearching(false);
    };
  }, [value, picked, near]);

  const pick = (s: CitySuggestion) => {
    setPicked(s.label);
    setSuggestions([]);
    onChangeText(s.label);
    onPick?.(s);
  };

  return (
    <View style={styles.wrap}>
      <TextField
        label={label}
        value={value}
        onChangeText={(text) => {
          setPicked(null);
          onChangeText(text);
        }}
        placeholder={placeholder}
        autoCapitalize="words"
        autoCorrect={false}
      />
      {suggestions.length > 0 ? (
        <View style={styles.dropdown} accessibilityRole="menu">
          {suggestions.map((s, i) => (
            <Pressable
              key={s.id}
              onPress={() => pick(s)}
              accessibilityRole="menuitem"
              accessibilityLabel={s.label}
              style={({ pressed }) => [styles.option, i > 0 && styles.optionDivider, pressed && styles.optionPressed]}
            >
              <Text style={styles.optionText} numberOfLines={1}>{s.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : searching ? (
        <Text style={styles.searchingText}>Searching…</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  dropdown: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: spacing.md,
  },
  optionDivider: { borderTopWidth: 1, borderTopColor: colors.border },
  optionPressed: { backgroundColor: colors.surface },
  optionText: { flex: 1, fontSize: 15, color: colors.text },
  searchingText: { fontSize: 13, color: colors.textMuted },
});
