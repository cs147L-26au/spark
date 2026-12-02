import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Image,
  Modal,
  Animated,
  Dimensions,
  Linking,
  Platform,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button } from "../../components/Button";
import { SparkMark } from "../../components/Logo";
import { Tag } from "../../components/Tag";
import { useApp } from "../../state/AppStore";
import { getPeopleHere, minutesAgoLabel } from "../../data/people";
import { colors, radius, spacing } from "../../theme";
import { Icon } from "../../components/Icon";
import { FavoriteButton } from "../../components/FavoriteButton";
import { ScreenBackground } from "../../components/ScreenBackground";

export default function SpaceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { findSpace, isFavorite, toggleFavorite, isCheckedIn } = useApp();
  const [showHere, setShowHere] = useState(false);
  // Backdrop fades in (Modal "fade"); only the sheet slides up over it.
  const sheetY = useRef(new Animated.Value(Dimensions.get("window").height)).current;
  useEffect(() => {
    if (!showHere) return;
    sheetY.setValue(Dimensions.get("window").height);
    Animated.timing(sheetY, { toValue: 0, duration: 280, useNativeDriver: true }).start();
  }, [showHere, sheetY]);

  const space = findSpace(String(id));

  if (!space) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScreenBackground />
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Space not found.</Text>
          <Button label="Go back" variant="secondary" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const fav = isFavorite(space.id);
  const checkedIn = isCheckedIn(space.id);
  const checkinCount = space.checkins + (checkedIn ? 1 : 0);
  const people = getPeopleHere(space.id, space.checkins);

  // Open the maps app with directions to this place — by coordinates when we
  // have them (live Places results), otherwise by name.
  const openDirections = () => {
    const dest =
      space.lat != null && space.lng != null
        ? `${space.lat},${space.lng}`
        : encodeURIComponent(space.name);
    const url = Platform.select({
      ios: `https://maps.apple.com/?daddr=${dest}&dirflg=d`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${dest}`,
    })!;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Top controls */}
        <View style={styles.topBar}>
          <Pressable
            hitSlop={12}
            onPress={() => router.back()}
            style={styles.circleBtn}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Icon name="chevron-left" />
          </Pressable>
          <View style={styles.circleBtn}>
            <FavoriteButton
              active={fav}
              onPress={() => toggleFavorite(space.id)}
              label={space.name}
            />
          </View>
        </View>

        {/* Hero */}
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
          <Text style={styles.name}>{space.name}</Text>
          <Text style={styles.meta}>
            {[space.type, space.distance, space.hours, space.price].filter(Boolean).join(" · ")}
          </Text>

          <View style={styles.tags}>
            {space.tags.map((t) => (
              <Tag key={t.label} label={t.label} tone={t.tone} />
            ))}
          </View>

          {space.description ? (
            <>
              <Text style={styles.sectionTitle}>About this space</Text>
              <Text style={styles.description}>{space.description}</Text>
            </>
          ) : null}

          <Pressable style={styles.checkinCard} onPress={() => setShowHere(true)}>
            <Text style={styles.checkinCount}>
              {checkinCount} {checkinCount === 1 ? "person is" : "people are"} checked in
            </Text>
            <View style={styles.checkinLinkRow}>
              <Text style={styles.checkinLink}>See more</Text>
              <Icon name="chevron-right" size={16} color={colors.primary} />
            </View>
          </Pressable>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Get directions" onPress={openDirections} />
        <Button
          label={checkedIn ? "Checked in ✓" : "Check in"}
          variant="secondary"
          onPress={() =>
            // Check-in is a verified flow; toggleCheckIn runs at its success step.
            // Already checked in → jump straight to the checked-in users list.
            router.push({
              pathname: checkedIn ? "/checkin/users" : "/checkin/intro",
              params: { spaceId: space.id },
            })
          }
        />
      </View>

      {/* Who's here bottom sheet */}
      <Modal
        visible={showHere}
        transparent
        animationType="fade"
        onRequestClose={() => setShowHere(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowHere(false)}>
          <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetY }] }]}>
          <Pressable onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Who's here</Text>
            <Text style={styles.sheetSub}>
              {checkinCount} checked in at {space.name}
            </Text>

            <ScrollView style={styles.peopleList} showsVerticalScrollIndicator={false}>
              {checkedIn ? (
                <View style={styles.personRow}>
                  <View style={[styles.avatar, { backgroundColor: colors.primaryTint }]}>
                    <Text style={styles.avatarText}>You</Text>
                  </View>
                  <View style={styles.personText}>
                    <Text style={styles.personName}>You</Text>
                    <Text style={styles.personMeta}>Checked in just now</Text>
                  </View>
                </View>
              ) : null}

              {people.map((p) => (
                <View key={p.id} style={styles.personRow}>
                  <View style={[styles.avatar, { backgroundColor: p.color }]}>
                    <Text style={styles.avatarText}>{p.name[0]}</Text>
                  </View>
                  <View style={styles.personText}>
                    <Text style={styles.personName}>{p.name}</Text>
                    <Text style={styles.personMeta}>
                      {p.icon} Into {p.interest} · {minutesAgoLabel(p.minsAgo)}
                    </Text>
                  </View>
                </View>
              ))}

              {people.length === 0 && !checkedIn ? (
                <View style={styles.emptyHereBox}>
                  <SparkMark size={84} variant="confused" />
                  <Text style={styles.emptyHereTitle}>Nobody's here yet</Text>
                  <Text style={styles.emptyHere}>
                    Be the first to check in and spark a connection.
                  </Text>
                </View>
              ) : null}
            </ScrollView>

            <Button label="Close" variant="secondary" onPress={() => setShowHere(false)} />
          </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: spacing.lg },
  topBar: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  hero: {
    height: 240,
    alignItems: "center",
    justifyContent: "center",
  },
  heroImg: { width: "100%", height: "100%" },
  heroEmoji: { fontSize: 72 },
  body: { padding: spacing.xl, gap: spacing.md },
  name: { fontSize: 26, fontWeight: "700", color: colors.text },
  meta: { fontSize: 14, color: colors.textSecondary, marginTop: -6 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.md,
  },
  description: { fontSize: 15, color: colors.textSecondary, lineHeight: 23, marginTop: -4 },
  checkinCard: {
    marginTop: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  checkinCount: { fontSize: 14, fontWeight: "600", color: colors.text },
  checkinLink: { fontSize: 14, fontWeight: "600", color: colors.primary },
  checkinLinkRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(10,15,30,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    maxHeight: "75%",
  },
  sheetHandle: {
    alignSelf: "center",
    width: 40,
    height: 5,
    borderRadius: 999,
    backgroundColor: colors.border,
    marginBottom: spacing.lg,
  },
  sheetTitle: { fontSize: 20, fontWeight: "700", color: colors.text },
  sheetSub: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  peopleList: { marginTop: spacing.lg, marginBottom: spacing.md },
  personRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 15, fontWeight: "700", color: colors.text },
  personText: { flex: 1 },
  personName: { fontSize: 15, fontWeight: "600", color: colors.text },
  personMeta: { fontSize: 13, color: colors.textSecondary, marginTop: 1 },
  emptyHereBox: { alignItems: "center", gap: 4, paddingVertical: spacing.lg },
  emptyHereTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.sm,
  },
  emptyHere: {
    textAlign: "center",
    color: colors.textMuted,
    fontSize: 14,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 24 },
  notFoundText: { fontSize: 16, color: colors.textSecondary },
});
