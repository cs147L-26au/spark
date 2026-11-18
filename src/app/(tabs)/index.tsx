import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Logo } from "../../components/Logo";
import { SpaceCard } from "../../components/SpaceCard";
import { Toast } from "../../components/Toast";
import { useApp } from "../../state/AppStore";
import { colors, radius, spacing } from "../../theme";

export default function HomeScreen() {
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
  const location = onboarding.city || "you";

  const onFavorite = (id: string) => {
    const wasFav = isFavorite(id);
    toggleFavorite(id);
    if (!wasFav) setToast(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <Toast
        message="Saved! Find it in your Favorites tab."
        visible={toast}
        onHide={() => setToast(false)}
      />

      <FlatList
        data={shown}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.listContent}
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
              <Pressable hitSlop={8} style={styles.gear}>
                <Text style={styles.gearIcon}>⚙︎</Text>
              </Pressable>
            </View>

            <Text style={styles.h1}>Spaces for you</Text>
            <Text style={styles.sub}>
              {spacesSource === "live"
                ? `Real spaces near ${location}.`
                : `Picked for you based on your interests near ${location}.`}
            </Text>

            {spacesError ? (
              <Text style={styles.notice}>
                Couldn't reach Google right now — showing sample spaces.
              </Text>
            ) : null}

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
        renderItem={({ item }) => (
          <SpaceCard
            space={item}
            isFavorite={isFavorite(item.id)}
            onPress={() => router.push(`/space/${item.id}`)}
            onToggleFavorite={() => onFavorite(item.id)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
        ListEmptyComponent={
          spacesLoading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.loadingText}>Finding spaces nearby…</Text>
            </View>
          ) : (
            <Text style={styles.loadingText}>No spaces found in this area.</Text>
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
    justifyContent: "space-between",
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  gear: { padding: 4 },
  gearIcon: { fontSize: 20, color: colors.textSecondary },
  h1: { fontSize: 26, fontWeight: "700", color: colors.text },
  sub: { marginTop: 4, fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  notice: {
    marginTop: 10,
    fontSize: 13,
    color: colors.warning,
    fontWeight: "500",
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: spacing.lg,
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
