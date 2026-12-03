import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Logo } from "../components/Logo";
import { Button } from "../components/Button";
import { colors, spacing } from "../theme";
import { ScreenBackground } from "../components/ScreenBackground";
import { useApp } from "../state/AppStore";

export default function WelcomeScreen() {
  const router = useRouter();
  const { accountsEnabled } = useApp();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <View style={styles.center}>
        <Logo width={202} />
        <Text style={styles.title}>Welcome, friend</Text>
        <Text style={styles.subtitle}>
          Find people who like what you like, in the places you already go.
        </Text>
      </View>

      <View style={styles.footer}>
        {/* With Supabase: real sign up / log in. Without it, the old demo
            shortcuts (Get started → onboarding, Log in → Home). */}
        <Button
          label="Get started"
          onPress={() =>
            router.push(accountsEnabled ? "/(auth)/signup" : "/(onboarding)/intro")
          }
        />
        <Button
          label="Log in to an existing account"
          variant="secondary"
          onPress={() =>
            accountsEnabled ? router.push("/(auth)/login") : router.replace("/(tabs)")
          }
        />
        <Text style={styles.caption}>Takes about a minute</Text>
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
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  title: {
    marginTop: spacing.lg,
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 300,
  },
  footer: { padding: spacing.xl, gap: spacing.md },
  caption: {
    textAlign: "center",
    fontSize: 12,
    color: colors.textMuted,
  },
});
