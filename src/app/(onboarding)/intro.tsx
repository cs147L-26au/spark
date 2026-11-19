import { useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  useWindowDimensions,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { SparkMark } from "../../components/Logo";
import { Button } from "../../components/Button";
import { colors, radius, spacing } from "../../theme";

type Visual = "connect" | "place" | "checkin" | "plan";
type Slide = { key: string; visual: Visual; title: string; body: string };

const SLIDES: Slide[] = [
  {
    key: "find",
    visual: "connect",
    title: "Find your people",
    body: "Meet people who are into the same things you are.",
  },
  {
    key: "where",
    visual: "place",
    title: "Right where you are",
    body: "At the cafes, libraries, and parks around you — real third spaces.",
  },
  {
    key: "checkin",
    visual: "checkin",
    title: "Check in, say hi",
    body: "See who's around, spark someone, and meet up — all in person.",
  },
  {
    key: "plan",
    visual: "plan",
    title: "Make plans together",
    body: "Start a group, pick a vibe, and keep every plan on a shared calendar.",
  },
];

function SlideVisual({ visual }: { visual: Visual }) {
  if (visual === "connect") {
    return (
      <View style={styles.connectRow}>
        <View style={[styles.avatar, { backgroundColor: colors.tagBlueBg, marginRight: -12 }]}>
          <Text style={styles.avatarEmoji}>🙂</Text>
        </View>
        <View style={styles.sparkWrap}>
          <SparkMark size={52} />
        </View>
        <View style={[styles.avatar, { backgroundColor: colors.tagGreenBg, marginLeft: -12 }]}>
          <Text style={styles.avatarEmoji}>😄</Text>
        </View>
      </View>
    );
  }
  const tiles: Record<"place" | "checkin" | "plan", { bg: string; emoji: string }> = {
    place: { bg: colors.tagBlueBg, emoji: "📍" },
    checkin: { bg: colors.tagYellowBg, emoji: "👋" },
    plan: { bg: colors.tagGreenBg, emoji: "📅" },
  };
  const tile = tiles[visual];
  return (
    <View style={[styles.tile, { backgroundColor: tile.bg }]}>
      <Text style={styles.tileEmoji}>{tile.emoji}</Text>
    </View>
  );
}

export default function IntroScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const isLast = index === SLIDES.length - 1;

  const goToQuestions = () => router.push("/(onboarding)/name");

  const onNext = () => {
    if (isLast) {
      goToQuestions();
      return;
    }
    listRef.current?.scrollToOffset({ offset: (index + 1) * width, animated: true });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable hitSlop={12} onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backChevron}>‹</Text>
        </Pressable>
        <Pressable hitSlop={12} onPress={goToQuestions}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) =>
          setIndex(Math.round(e.nativeEvent.contentOffset.x / width))
        }
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <SlideVisual visual={item.visual} />
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <View
              key={s.key}
              style={[styles.dot, i === index ? styles.dotActive : styles.dotInactive]}
            />
          ))}
        </View>
        <Button label={isLast ? "Let's go" : "Next"} onPress={onNext} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    height: 36,
  },
  backBtn: { width: 32, justifyContent: "center" },
  backChevron: { fontSize: 34, color: colors.text, marginTop: -4 },
  skip: { fontSize: 15, fontWeight: "600", color: colors.textSecondary },

  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    gap: spacing.xl,
  },
  title: { fontSize: 24, fontWeight: "700", color: colors.text, textAlign: "center" },
  body: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 300,
    marginTop: -spacing.sm,
  },

  connectRow: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.bg,
  },
  avatarEmoji: { fontSize: 30 },
  sparkWrap: { zIndex: 2 },
  tile: {
    width: 96,
    height: 96,
    borderRadius: radius.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  tileEmoji: { fontSize: 46 },

  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md, gap: spacing.lg },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6 },
  dot: { height: 6, borderRadius: 999 },
  dotActive: { width: 20, backgroundColor: colors.primary },
  dotInactive: { width: 6, backgroundColor: colors.border },
});
