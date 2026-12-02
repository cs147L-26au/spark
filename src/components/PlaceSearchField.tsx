import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type ViewStyle } from "react-native";
import type { Space } from "../data/spaces";
import { colors, font, radius, spacing } from "../theme";

const MAX_SUGGESTIONS = 5;

/**
 * Location input with the onboarding-style dropdown: type to search places and
 * pick one from the list below. Use it everywhere a user sets a location.
 * `options` should already be ranked (best matches first).
 */
export function PlaceSearchField({
  value,
  options,
  onPick,
  placeholder = "Where's the plan?",
  style,
  autoFocus = false,
}: {
  value?: Space;
  options: Space[];
  onPick: (space: Space | undefined) => void;
  placeholder?: string;
  /** Applied to the input card (e.g. an error outline). */
  style?: StyleProp<ViewStyle>;
  autoFocus?: boolean;
}) {
  const [query, setQuery] = useState(value?.name ?? "");
  const [focused, setFocused] = useState(autoFocus);

  useEffect(() => {
    if (!focused) setQuery(value?.name ?? "");
  }, [value, focused]);

  const q = query.trim().toLowerCase();
  const showingPicked = !!value && query === value.name;
  const suggestions = focused && !showingPicked
    ? options.filter(({ name, type }) => !q || `${name} ${type}`.toLowerCase().includes(q)).slice(0, MAX_SUGGESTIONS)
    : [];

  return (
    <View style={styles.wrap}>
      <View style={[styles.card, style]}>
        <TextInput
          accessibilityLabel={placeholder}
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            // Typing again un-picks the place until a new one is chosen.
            if (value && text !== value.name) onPick(undefined);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          autoFocus={autoFocus}
          autoCorrect={false}
          returnKeyType="search"
          cursorColor={colors.primary}
          selectionColor={colors.primary}
          style={styles.input}
        />
      </View>
      {suggestions.length > 0 ? (
        <View style={styles.dropdown} accessibilityRole="menu">
          {suggestions.map((space, i) => (
            <Pressable
              key={space.id}
              accessibilityRole="menuitem"
              accessibilityLabel={space.name}
              onPress={() => {
                onPick(space);
                setQuery(space.name);
                setFocused(false);
              }}
              style={({ pressed }) => [styles.option, i > 0 && styles.optionDivider, pressed && styles.optionPressed]}
            >
              <Text style={styles.optionText} numberOfLines={1}>{space.name}</Text>
              <Text style={styles.optionMeta} numberOfLines={1}>
                {[space.type, space.distance].filter(Boolean).join(" · ")}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : focused && q && !showingPicked ? (
        <Text style={styles.empty}>No places found. Try another search.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  input: { ...font.title, padding: 0, minHeight: 28 },
  // Same dropdown as onboarding's city search.
  dropdown: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  option: { paddingHorizontal: 14, paddingVertical: 12, gap: 2 },
  optionDivider: { borderTopWidth: 1, borderTopColor: colors.border },
  optionPressed: { backgroundColor: colors.surface },
  optionText: { fontSize: 15, color: colors.text },
  optionMeta: { ...font.caption },
  empty: { ...font.caption, color: colors.textMuted },
});
