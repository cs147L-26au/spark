import { useMemo, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SpaceCard } from "../../components/SpaceCard";
import { Toast } from "../../components/Toast";
import { Button } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { SpaceFilterSheet } from "../../components/SpaceFilterSheet";
import { activeFilterCount, DEFAULT_FILTERS, matchesFilters, type SpaceFilters } from "../../data/spaceFilters";
import { getHomeSection, getSectionItems } from "../../data/homeSections";
import { useApp } from "../../state/AppStore";
import { colors, radius, spacing } from "../../theme";

/** "See more" for a Home section: every card in that section as a vertical list, with filters. */
export default function ExploreSectionScreen() {
  const router = useRouter();
  const { section: sectionId } = useLocalSearchParams<{ section: string }>();
  const { spaces, onboarding, isFavorite, toggleFavorite } = useApp();
  const [toast, setToast] = useState(false);
  const [filters, setFilters] = useState<SpaceFilters>(DEFAULT_FILTERS);
  const [filtering, setFiltering] = useState(false);

  const section = getHomeSection(sectionId ?? "");
  const items = useMemo(
    () => (section ? getSectionItems(section.id, spaces, onboarding.interests) : []),
    [section, spaces, onboarding.interests]
  );
  const types = useMemo(() => [...new Set(items.map((it) => it.space.type))].sort(), [items]);
  const shown = useMemo(() => items.filter((it) => matchesFilters(it.space, filters)), [items, filters]);
  const activeCount = activeFilterCount(filters);

  const onFavorite = (id: string) => {
    const wasFav = isFavorite(id);
    toggleFavorite(id);
    if (!wasFav) setToast(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <ScreenHeader
        title={section?.title ?? "Explore"}
        right={section ? <Pressable
          hitSlop={12}
          onPress={() => setFiltering(true)}
          accessibilityRole="button"
          accessibilityLabel={activeCount ? `Filters, ${activeCount} on` : "Filters"}
          style={styles.filterButton}
        >
          <Icon name="filter" size={22} color={activeCount ? colors.primary : undefined} />
          {activeCount > 0 && <View style={styles.filterDot} />}
        </Pressable> : undefined}
      />
      <Toast message="Saved to your favorites!" visible={toast} onHide={() => setToast(false)} />
      <FlatList
        data={shown}
        keyExtractor={(it) => it.space.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
        renderItem={({ item }) => (
          <SpaceCard
            space={item.space}
            highlight={item.highlight}
            isFavorite={isFavorite(item.space.id)}
            onPress={() => router.push(`/space/${item.space.id}`)}
            onToggleFavorite={() => onFavorite(item.space.id)}
          />
        )}
        ListEmptyComponent={section ? (
          <View style={styles.emptyBox}>
            <Text style={styles.empty}>No spaces match your filters. Try turning a few off.</Text>
            <Button label="Clear filters" variant="secondary" onPress={() => setFilters(DEFAULT_FILTERS)} />
          </View>
        ) : <Text style={styles.empty}>This section isn't available.</Text>}
      />
      <SpaceFilterSheet
        visible={filtering}
        filters={filters}
        onChange={setFilters}
        types={types}
        resultCount={shown.length}
        onClose={() => setFiltering(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.xl },
  empty: { textAlign: "center", color: colors.textMuted, fontSize: 14, marginTop: spacing.xl },
  emptyBox: { gap: spacing.lg },
  filterButton: { padding: spacing.xs },
  filterDot: {
    position: "absolute", top: 0, right: 0, width: 8, height: 8,
    borderRadius: radius.pill, backgroundColor: colors.primary,
  },
});
