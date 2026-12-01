import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  Animated,
  Easing,
  useWindowDimensions,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { SparkMark } from "../../components/Logo";
import { Button } from "../../components/Button";
import { colors, spacing } from "../../theme";
import { Icon } from "../../components/Icon";
import { ScreenBackground } from "../../components/ScreenBackground";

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

// Tall enough for the orbiting stars (radius 87 + half a 90px star, each side).
const VISUAL_HEIGHT = 270;

/** Gently floats its children up and down 10px on a loop. */
function Float({ children }: { children: ReactNode }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -10, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [y]);
  return <Animated.View style={{ transform: [{ translateY: y }] }}>{children}</Animated.View>;
}

const ORBIT_STAR = 90;
const ORBIT_VARIANTS = ["teal", "purple", "yellow"] as const;

/**
 * Three stars circling slowly while drifting in toward each other and back out,
 * so they look like they're meeting. Stars stay upright as the ring turns.
 */
function MeetingStars() {
  const spin = useRef(new Animated.Value(0)).current;
  const meet = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const spinLoop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true })
    );
    const meetLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(meet, { toValue: 1, duration: 2250, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(meet, { toValue: 0, duration: 2250, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    spinLoop.start();
    meetLoop.start();
    return () => {
      spinLoop.stop();
      meetLoop.stop();
    };
  }, [spin, meet]);

  const ringRotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  const counterRotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-360deg"] });
  const orbitRadius = meet.interpolate({ inputRange: [0, 1], outputRange: [-87, -45] });

  return (
    <Animated.View style={[styles.orbit, { transform: [{ rotate: ringRotate }] }]}>
      {ORBIT_VARIANTS.map((variant, i) => {
        const angle = `${i * 120}deg`;
        const unAngle = `${-i * 120}deg`;
        return (
          <Animated.View
            key={variant}
            style={[
              styles.orbitStar,
              {
                transform: [
                  { rotate: angle },
                  { translateY: orbitRadius },
                  { rotate: unAngle },
                  { rotate: counterRotate },
                ],
              },
            ]}
          >
            <SparkMark size={ORBIT_STAR} variant={variant} />
          </Animated.View>
        );
      })}
    </Animated.View>
  );
}

function SlideVisual({ visual }: { visual: Visual }) {
  let art: ReactNode;
  if (visual === "connect") art = <SparkMark size={220} variant="match" />;
  else if (visual === "place") art = <SparkMark size={170} variant="energetic" />;
  else if (visual === "checkin") art = <SparkMark size={180} variant="sparkles" />;
  else art = <MeetingStars />;
  return (
    <View style={styles.visual}>
      <Float>{art}</Float>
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
      <ScreenBackground />
      <View style={styles.topBar}>
        <Pressable hitSlop={12} onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="chevron-left" />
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

  visual: { height: VISUAL_HEIGHT, alignItems: "center", justifyContent: "center" },
  orbit: { width: VISUAL_HEIGHT, height: VISUAL_HEIGHT, alignItems: "center", justifyContent: "center" },
  orbitStar: { position: "absolute" },

  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md, gap: spacing.lg },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6 },
  dot: { height: 6, borderRadius: 999 },
  dotActive: { width: 20, backgroundColor: colors.primary },
  dotInactive: { width: 6, backgroundColor: colors.border },
});
