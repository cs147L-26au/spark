import { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Easing } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useApp } from "../../state/AppStore";
import { SparkMark } from "../../components/Logo";
import { colors, radius, spacing } from "../../theme";
import { ScreenBackground } from "../../components/ScreenBackground";

export default function FindingScreen() {
  const router = useRouter();
  const { onboarding, refreshSpaces, saveProfile } = useApp();
  const progress = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Gentle pulse on the mascot.
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.12,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Progress bar fills while we fetch real nearby spaces in the background.
    Animated.timing(progress, {
      toValue: 1,
      duration: 2400,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();

    // Navigate once the fetch settles AND a minimum display time has passed,
    // so the loader never flashes by too quickly.
    const start = Date.now();
    const MIN_MS = 2200;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      router.replace("/(tabs)");
    };
    // Logged in: save the onboarding answers to the account (no-op otherwise).
    // Best effort, so a network hiccup never blocks landing on Home.
    const saved = saveProfile().catch(() => undefined);
    Promise.all([refreshSpaces(), saved]).finally(() => {
      const wait = Math.max(0, MIN_MS - (Date.now() - start));
      setTimeout(go, wait);
    });
  }, []);

  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["5%", "100%"],
  });

  const location = onboarding.city || "you";

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <View style={styles.center}>
        <Animated.View style={[styles.mascot, { transform: [{ scale: pulse }] }]}>
          <SparkMark size={88} variant="sparkles" />
        </Animated.View>
        <Text style={styles.title}>Finding spaces you'll enjoy…</Text>
        <Text style={styles.subtitle}>
          Matching your interests with shared spaces near {location}.
        </Text>

        <View style={styles.track}>
          <Animated.View style={[styles.fill, { width }]} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    gap: spacing.md,
  },
  mascot: { marginBottom: spacing.lg },
  title: { fontSize: 22, fontWeight: "700", color: colors.text, textAlign: "center" },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 300,
  },
  track: {
    marginTop: spacing.xl,
    width: "70%",
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.pill, backgroundColor: colors.primary },
});
