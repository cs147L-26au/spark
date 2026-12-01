import { useMemo, useState } from "react";
import { View, Text, TextInput, FlatList, Pressable, Keyboard, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { SpaceCard } from "../../components/SpaceCard";
import { PlacesMap, type MapMarker } from "../../components/PlacesMap";
import { useApp } from "../../state/AppStore";
import { colors, radius, shadow, spacing } from "../../theme";
import { Icon } from "../../components/Icon";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useTabBarSpace } from "../../components/tabBarLayout";
import { useTabBarScroll } from "../../components/TabBarVisibility";

// Fallback center (Stanford area) when we have no location yet.
const DEFAULT_CENTER = { lat: 37.4275, lng: -122.1697 };

export default function DiscoverScreen() {
  const tabBarSpace = useTabBarSpace();
  const onTabScroll = useTabBarScroll();
  const router = useRouter();
  const { spaces, coords, isFavorite, toggleFavorite } = useApp();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  // Map markers: every space that has coordinates (independent of the search
  // box so the WebView doesn't reload on each keystroke).
  const markers = useMemo<MapMarker[]>(
    () =>
      spaces
        .filter((s) => s.lat != null && s.lng != null)
        .map((s) => ({ id: s.id, lat: s.lat!, lng: s.lng!, name: s.name })),
    [spaces]
  );

  const center = useMemo(() => {
    if (coords) return { lat: coords.latitude, lng: coords.longitude };
    if (markers[0]) return { lat: markers[0].lat, lng: markers[0].lng };
    return DEFAULT_CENTER;
  }, [coords, markers]);

  const q = query.trim().toLowerCase();
  const results = q
    ? spaces.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.type.toLowerCase().includes(q) ||
          s.tags.some((t) => t.label.toLowerCase().includes(q))
      )
    : spaces;

  // Autocomplete: top nearby matches while the search box is focused.
  const suggestions = focused && q ? results.slice(0, 5) : [];

  const openSpace = (id: string) => {
    Keyboard.dismiss();
    setFocused(false);
    router.push(`/space/${id}`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScreenBackground />
      <View style={styles.header}>
        <Text style={styles.h1}>Discover</Text>
        <Text style={styles.sub}>Shared spaces on the map around you.</Text>

        <View style={styles.searchWrap}>
          <View style={styles.searchBox}>
            <Icon name="search" size={20} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Search spaces, types, or vibes"
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
            />
            {query ? (
              <Pressable
                hitSlop={12}
                onPress={() => setQuery("")}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <Icon name="close" size={18} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {focused && q ? (
            <View style={styles.dropdown} accessibilityRole="menu">
              {suggestions.length > 0 ? (
                suggestions.map((s, i) => (
                  <Pressable
                    key={s.id}
                    onPress={() => openSpace(s.id)}
                    accessibilityRole="menuitem"
                    accessibilityLabel={`${s.name}, ${s.type}, ${s.distance}`}
                    style={({ pressed }) => [
                      styles.option,
                      i > 0 && styles.optionDivider,
                      pressed && styles.optionPressed,
                    ]}
                  >
                    <Text style={styles.optionName} numberOfLines={1}>
                      {s.name}
                    </Text>
                    <Text style={styles.optionMeta} numberOfLines={1}>
                      {[s.type, s.distance].filter(Boolean).join(" · ")}
                    </Text>
                  </Pressable>
                ))
              ) : (
                <Text style={styles.noMatch}>No nearby spaces match "{query.trim()}".</Text>
              )}
            </View>
          ) : null}
        </View>
      </View>

      <PlacesMap
        center={center}
        markers={markers}
        onSelect={(id) => router.push(`/space/${id}`)}
        style={styles.map}
      />

      <FlatList
        data={results}
        keyExtractor={(s) => s.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: tabBarSpace }]}
        onScroll={onTabScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <SpaceCard
            space={item}
            isFavorite={isFavorite(item.id)}
            onPress={() => router.push(`/space/${item.id}`)}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
        ListEmptyComponent={
          <Text style={styles.empty}>No spaces match "{query}".</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  h1: { fontSize: 26, fontWeight: "700", color: colors.text },
  sub: { marginTop: 4, fontSize: 14, color: colors.textSecondary },
  // Sits above the map (a WebView), so it needs zIndex + elevation.
  searchWrap: { zIndex: 10, elevation: 10 },
  dropdown: {
    position: "absolute",
    top: spacing.lg + 46 + 4,
    left: 0,
    right: 0,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: "hidden",
    ...shadow.card,
  },
  option: { paddingHorizontal: 14, paddingVertical: 10, gap: 2 },
  optionDivider: { borderTopWidth: 1, borderTopColor: colors.border },
  optionPressed: { backgroundColor: colors.surface },
  optionName: { fontSize: 15, fontWeight: "600", color: colors.text },
  optionMeta: { fontSize: 13, color: colors.textSecondary },
  noMatch: { paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: colors.textMuted },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.text },
  map: { height: 260 },
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  empty: {
    textAlign: "center",
    color: colors.textMuted,
    marginTop: spacing.xl,
    fontSize: 14,
  },
});
