import { View, Text, FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { SpaceCard } from "../../components/SpaceCard";
import type { Space } from "../../data/spaces";
import { useApp } from "../../state/AppStore";
import { colors, spacing } from "../../theme";
import { Icon } from "../../components/Icon";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useTabBarSpace } from "../../components/tabBarLayout";
import { useTabBarScroll } from "../../components/TabBarVisibility";

export default function FavoritesScreen() {
  const tabBarSpace = useTabBarSpace();
  const onTabScroll = useTabBarScroll();
  const router = useRouter();
  const { favorites, findSpace, isFavorite, toggleFavorite } = useApp();

  const saved = favorites
    .map((id) => findSpace(id))
    .filter((s): s is Space => !!s);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScreenBackground />
      <View style={styles.header}>
        <Text style={styles.h1}>My favorites</Text>
        <Text style={styles.sub}>
          {saved.length === 0
            ? "No saved spaces yet"
            : `${saved.length} saved space${saved.length === 1 ? "" : "s"}`}
        </Text>
      </View>

      {saved.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="heart" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Nothing saved yet</Text>
          <Text style={styles.emptyText}>
            Tap the heart on a space to save it here for later.
          </Text>
        </View>
      ) : (
        <FlatList
          data={saved}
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
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.lg },
  h1: { fontSize: 26, fontWeight: "700", color: colors.text },
  sub: { marginTop: 4, fontSize: 14, color: colors.textSecondary },
  listContent: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    gap: 10,
    marginTop: -40,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.text },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
});
