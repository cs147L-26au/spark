import { View, Text, Pressable, Image, StyleSheet } from "react-native";
import { colors, radius, shadow, spacing } from "../theme";
import type { Space } from "../data/spaces";

/** A space in a feed/list: hero color block, name, meta, and a favorite heart. */
export function SpaceCard({
  space,
  isFavorite,
  onPress,
  onToggleFavorite,
}: {
  space: Space;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.hero, { backgroundColor: space.heroColor }]}>
        {space.photoUrl ? (
          <Image
            source={{ uri: space.photoUrl }}
            style={styles.heroImg}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.heroEmoji}>{space.emoji}</Text>
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text style={styles.name} numberOfLines={1}>
            {space.name}
          </Text>
          <Pressable
            hitSlop={10}
            onPress={onToggleFavorite}
            style={styles.heartBtn}
          >
            <Text style={[styles.heart, isFavorite && styles.heartActive]}>
              {isFavorite ? "♥" : "♡"}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {[space.type, space.hours].filter(Boolean).join(" · ")}
        </Text>
        <Text style={styles.distance}>{space.distance}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    ...shadow.card,
  },
  pressed: { opacity: 0.95 },
  hero: {
    height: 108,
    alignItems: "center",
    justifyContent: "center",
  },
  heroImg: { width: "100%", height: "100%" },
  heroEmoji: { fontSize: 40 },
  body: { padding: spacing.lg, gap: 2 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  name: { flex: 1, fontSize: 17, fontWeight: "700", color: colors.text },
  heartBtn: { paddingLeft: spacing.sm },
  heart: { fontSize: 22, color: colors.textMuted },
  heartActive: { color: "#E5484D" },
  meta: { fontSize: 14, color: colors.textSecondary },
  distance: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
});
