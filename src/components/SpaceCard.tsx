import { View, Text, Image, StyleSheet } from "react-native";
import { colors, font, radius, shadow, spacing } from "../theme";
import type { Space } from "../data/spaces";
import { getSpaceAttributes } from "../data/spaceFilters";
import { Bounceable } from "./Bounceable";
import { FavoriteButton } from "./FavoriteButton";
import { Icon } from "./Icon";

/** A space in a feed/list: hero color block with a rating label, name, meta, and a favorite heart. */
export function SpaceCard({
  space,
  isFavorite,
  onPress,
  onToggleFavorite,
  highlight,
  width,
}: {
  space: Space;
  isFavorite?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
  /** Extra line in the brand color (e.g. event time or check-in trend). */
  highlight?: string;
  /** Fixed width, for horizontal carousels. */
  width?: number;
}) {
  const rating = getSpaceAttributes(space).rating.toFixed(1);
  return (
    <Bounceable
      onPress={onPress}
      accessibilityLabel={space.name}
      style={[styles.card, width != null && { width }]}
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
        <View style={styles.rating} accessibilityLabel={`Rated ${rating} out of 5`}>
          <Text style={styles.ratingText}>{`\u2605 ${rating}`}</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text style={styles.name} numberOfLines={1}>
            {space.name}
          </Text>
          {onToggleFavorite && <View style={styles.heartBtn}>
            <FavoriteButton
              active={isFavorite ?? false}
              onPress={onToggleFavorite}
              label={space.name}
            />
          </View>}
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {[space.type, space.hours, space.price, space.distance].filter(Boolean).join(" · ")}
        </Text>
        {highlight ? (
          <Text style={styles.highlight} numberOfLines={1}>
            {highlight}
          </Text>
        ) : null}
      </View>
    </Bounceable>
  );
}

// The photo fills 3/4 of the card; the text block gets the bottom 1/4.
const CARD_HEIGHT = 320;
const HERO_HEIGHT = CARD_HEIGHT * 0.75;

const styles = StyleSheet.create({
  card: {
    height: CARD_HEIGHT,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    ...shadow.card,
  },
  hero: {
    height: HERO_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  rating: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
  },
  ratingText: { ...font.caption, fontWeight: "600", color: colors.text },
  heroImg: { width: "100%", height: "100%" },
  heroEmoji: { fontSize: 40 },
  body: { flex: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, gap: 2 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  name: { ...font.title, flex: 1, fontWeight: "700" },
  heartBtn: { paddingLeft: spacing.sm },
  meta: font.caption,
  highlight: { ...font.caption, fontWeight: "600", color: colors.primary },
});
