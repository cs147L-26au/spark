import { View, Text, Pressable, Image, StyleSheet } from "react-native";
import { colors, radius, shadow, spacing } from "../theme";
import type { Space } from "../data/spaces";
import { FavoriteButton } from "./FavoriteButton";
import { Icon } from "./Icon";

/** A space in a feed/list: hero color block, name, meta, and a favorite heart. */
export function SpaceCard({
  space,
  isFavorite,
  onPress,
  onToggleFavorite,
  highlight,
  width,
}: {
  space: Space;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
  /** Extra line in the brand color (e.g. event time or check-in trend). */
  highlight?: string;
  /** Fixed width, for horizontal carousels. */
  width?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, width != null && { width }, pressed && styles.pressed]}
    >
      <View style={[styles.hero, { backgroundColor: space.heroColor }]}>
        {space.photoUrl ? (
          <Image
            source={{ uri: space.photoUrl }}
            style={styles.heroImg}
            resizeMode="cover"
          />
        ) : space.emoji ? (
          <Text style={styles.heroEmoji}>{space.emoji}</Text>
        ) : (
          <Icon name="image" size={32} color={colors.textMuted} />
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text style={styles.name} numberOfLines={1}>
            {space.name}
          </Text>
          <View style={styles.heartBtn}>
            <FavoriteButton
              active={isFavorite}
              onPress={onToggleFavorite}
              label={space.name}
            />
          </View>
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {[space.type, space.hours, space.price].filter(Boolean).join(" · ")}
        </Text>
        <Text style={styles.distance}>{space.distance}</Text>
        {highlight ? (
          <Text style={styles.highlight} numberOfLines={1}>
            {highlight}
          </Text>
        ) : null}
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
  meta: { fontSize: 14, color: colors.textSecondary },
  distance: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  highlight: { fontSize: 13, fontWeight: "600", color: colors.primary, marginTop: 4 },
});
