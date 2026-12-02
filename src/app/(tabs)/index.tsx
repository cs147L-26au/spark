import { useEffect, useMemo, useState } from "react";
import {
  HOME_SECTIONS,
  SECTION_PREVIEW,
  getSectionItems,
  type HomeSection,
  type SectionItem,
} from "../../data/homeSections";
import { Button } from "../../components/Button";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Logo, SparkMark } from "../../components/Logo";
import { SparkHero } from "../../components/checkin/SparkHero";
import { AnimatedIn } from "../../components/AnimatedIn";
import { SpaceCard } from "../../components/SpaceCard";
import { Toast } from "../../components/Toast";
import { tapLight } from "../../components/haptics";
import { useApp } from "../../state/AppStore";
import { colors, radius, shadowSpace, spacing } from "../../theme";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useTabBarSpace } from "../../components/tabBarLayout";
import { useTabBarScroll } from "../../components/TabBarVisibility";

const CAROUSEL_CARD = 248;

/** One explore section: title, a horizontal row of 6 cards, and a See more button. */
function SectionRow({
  section,
  items,
  isFavorite,
  onFavorite,
  onOpen,
  onSeeMore,
}: {
  section: HomeSection;
  items: SectionItem[];
  isFavorite: (id: string) => boolean;
  onFavorite: (id: string) => void;
  onOpen: (id: string) => void;
  onSeeMore: () => void;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {section.title}
      </Text>
      <FlatList
        horizontal
        data={items.slice(0, SECTION_PREVIEW)}
        keyExtractor={(it) => it.space.id}
        showsHorizontalScrollIndicator={false}
        style={styles.carousel}
        contentContainerStyle={styles.carouselContent}
        ItemSeparatorComponent={() => <View style={{ width: spacing.md }} />}
        renderItem={({ item }) => (
          <SpaceCard
            space={item.space}
            highlight={item.highlight}
            width={CAROUSEL_CARD}
            isFavorite={isFavorite(item.space.id)}
            onPress={() => onOpen(item.space.id)}
            onToggleFavorite={() => onFavorite(item.space.id)}
          />
        )}
      />
      <Button
        label={`See more ${section.title.toLowerCase()}`}
        variant="secondary"
        onPress={onSeeMore}
      />
    </View>
  );
}

export default function HomeScreen() {
  const tabBarSpace = useTabBarSpace();
  const onTabScroll = useTabBarScroll();
  const router = useRouter();
  const {
    onboarding,
    spaces,
    spacesLoading,
    spacesSource,
    spacesError,
    refreshSpaces,
    isFavorite,
    toggleFavorite,
  } = useApp();
  const [filter, setFilter] = useState<string | null>(null);
  const [toast, setToast] = useState(false);

  // If we landed here without ever fetching (e.g. deep link), try once.
  useEffect(() => {
    if (spacesSource === "mock") refreshSpaces();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Build filter chips from whatever categories are actually present.
  const filters = useMemo(() => {
    const types = Array.from(new Set(spaces.map((s) => s.type)));
    return [{ label: "All", type: null as string | null }].concat(
      types.map((t) => ({ label: t, type: t }))
    );
  }, [spaces]);

  const shown = filter ? spaces.filter((s) => s.type === filter) : spaces;

  const sections = useMemo(
    () =>
      HOME_SECTIONS.map((section) => ({
        section,
        items: getSectionItems(section.id, spaces, onboarding.interests),
      })),
    [spaces, onboarding.interests]
  );

  const onFavorite = (id: string) => {
    const wasFav = isFavorite(id);
    toggleFavorite(id);
    if (!wasFav) {
      tapLight();
      setToast(true);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScreenBackground />
      <Toast
        message="Saved to your favorites!"
        visible={toast}
        onHide={() => setToast(false)}
        bottomOffset={tabBarSpace}
      />

      <FlatList
        data={shown}
        keyExtractor={(s) => s.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: tabBarSpace }]}
        onScroll={onTabScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={spacesLoading}
            onRefresh={refreshSpaces}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.topBar}>
              <Logo width={96} />
            </View>

            <Text style={styles.h1}>
              Hi there, {onboarding.name.trim() || "Jane"}
            </Text>
            <Text style={styles.sub}>Where would you like to explore today?</Text>

            {spacesError ? (
              <Text style={styles.notice}>
                Couldn't reach Google right now — showing sample spaces.
              </Text>
            ) : null}

            {sections.map(({ section, items }) => (
              <SectionRow
                key={section.id}
                section={section}
                items={items}
                isFavorite={isFavorite}
                onFavorite={onFavorite}
                onOpen={(id) => router.push(`/space/${id}`)}
                onSeeMore={() => router.push({ pathname: "/explore/[section]", params: { section: section.id } })}
              />
            ))}

            <Text style={[styles.sectionTitle, styles.allTitle]} accessibilityRole="header">
              All nearby spaces
            </Text>
            <View style={styles.filterRow}>
              {filters.map((f) => {
                const active = filter === f.type;
                return (
                  <Pressable
                    key={f.label}
                    onPress={() => setFilter(f.type)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <AnimatedIn index={index}>
            <SpaceCard
              space={item}
              isFavorite={isFavorite(item.id)}
              onPress={() => router.push(`/space/${item.id}`)}
              onToggleFavorite={() => onFavorite(item.id)}
            />
          </AnimatedIn>
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
        ListEmptyComponent={
          spacesLoading ? (
            <View style={styles.loadingBox}>
              <SparkHero decoration="notes" size={72} bounce />
              <Text style={styles.loadingText}>Finding spaces nearby…</Text>
            </View>
          ) : (
            <View style={styles.loadingBox}>
              <SparkMark size={84} variant="confused" />
              <Text style={styles.loadingText}>No spaces found in this area.</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  listContent: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  h1: { fontSize: 26, fontWeight: "700", color: colors.text },
  sub: { marginTop: 4, fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  notice: {
    marginTop: 10,
    fontSize: 13,
    color: colors.warning,
    fontWeight: "500",
  },
  section: { marginTop: spacing.xl, gap: spacing.md },
  sectionTitle: { fontSize: 20, fontWeight: "700", color: colors.text },
  allTitle: { marginTop: spacing.xxl },
  // Bleed the carousel to the screen edges; pad its content back in.
  // Vertical padding keeps the cards' drop shadow from being clipped.
  carousel: { marginHorizontal: -spacing.xl, marginTop: -shadowSpace.top, marginBottom: -spacing.sm },
  carouselContent: { paddingHorizontal: spacing.xl, paddingTop: shadowSpace.top, paddingBottom: shadowSpace.bottom },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  chipTextActive: { color: colors.textOnPrimary },
  loadingBox: { alignItems: "center", gap: 10, marginTop: spacing.xxl },
  loadingText: {
    textAlign: "center",
    color: colors.textMuted,
    fontSize: 14,
    marginTop: spacing.xl,
  },
});
