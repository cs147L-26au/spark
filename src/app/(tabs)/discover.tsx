import { useMemo, useState } from "react";
import { View, Text, TextInput, FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { SpaceCard } from "../../components/SpaceCard";
import { PlacesMap, type MapMarker } from "../../components/PlacesMap";
import { useApp } from "../../state/AppStore";
import { colors, radius, spacing } from "../../theme";
import { Icon } from "../../components/Icon";

// Fallback center (Stanford area) when we have no location yet.
const DEFAULT_CENTER = { lat: 37.4275, lng: -122.1697 };

export default function DiscoverScreen() {
  const router = useRouter();
  const { spaces, coords, isFavorite, toggleFavorite } = useApp();
  const [query, setQuery] = useState("");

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

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.h1}>Discover</Text>
        <Text style={styles.sub}>Shared spaces on the map around you.</Text>

        <View style={styles.searchBox}>
          <Icon name="search" size={20} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search spaces, types, or vibes"
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
          />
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
        contentContainerStyle={styles.listContent}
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
