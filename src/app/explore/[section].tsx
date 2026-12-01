import { useMemo, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SpaceCard } from "../../components/SpaceCard";
import { Toast } from "../../components/Toast";
import { getHomeSection, getSectionItems } from "../../data/homeSections";
import { useApp } from "../../state/AppStore";
import { colors, spacing } from "../../theme";

/** "See more" for a Home section: every card in that section as a vertical list. */
export default function ExploreSectionScreen() {
  const router = useRouter();
  const { section: sectionId } = useLocalSearchParams<{ section: string }>();
  const { spaces, onboarding, isFavorite, toggleFavorite } = useApp();
  const [toast, setToast] = useState(false);

  const section = getHomeSection(sectionId ?? "");
  const items = useMemo(
    () => (section ? getSectionItems(section.id, spaces, onboarding.interests) : []),
    [section, spaces, onboarding.interests]
  );

  const onFavorite = (id: string) => {
    const wasFav = isFavorite(id);
    toggleFavorite(id);
    if (!wasFav) setToast(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <ScreenHeader title={section?.title ?? "Explore"} />
      <Toast message="Saved to your favorites!" visible={toast} onHide={() => setToast(false)} />
      <FlatList
        data={items}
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
        ListEmptyComponent={<Text style={styles.empty}>This section isn't available.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.xl },
  empty: { textAlign: "center", color: colors.textMuted, fontSize: 14, marginTop: spacing.xl },
});
