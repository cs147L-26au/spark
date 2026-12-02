import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ProgressBar } from "./ProgressBar";
import { Button } from "./Button";
import { colors, spacing } from "../theme";
import { Icon } from "./Icon";
import { ScreenBackground } from "./ScreenBackground";

type Props = {
  step: number;
  /** Hide the progress bar (e.g. when a step is reused to edit a profile field). */
  hideProgress?: boolean;
  total: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  /** Primary footer button */
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  /** When false, content is not scrollable (e.g. centered layouts). */
  scroll?: boolean;
};

export function OnboardingScaffold({
  step,
  hideProgress = false,
  total,
  title,
  subtitle,
  children,
  primaryLabel,
  onPrimary,
  primaryDisabled = false,
  primaryLoading = false,
  scroll = true,
}: Props) {
  const router = useRouter();

  const Body = scroll ? ScrollView : View;
  const bodyProps = scroll
    ? {
        contentContainerStyle: styles.scrollContent,
        keyboardShouldPersistTaps: "handled" as const,
        showsVerticalScrollIndicator: false,
      }
    : { style: styles.staticBody };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable
            hitSlop={12}
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Icon name="chevron-left" />
          </Pressable>
          {hideProgress ? null : <ProgressBar step={step} total={total} />}
        </View>

        <Body {...(bodyProps as any)}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          <View style={styles.content}>{children}</View>
        </Body>

        <View style={styles.footer}>
          <Button
            label={primaryLabel}
            onPress={onPrimary}
            disabled={primaryDisabled}
            loading={primaryLoading}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  backBtn: { width: 32, height: 28, justifyContent: "center" },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  staticBody: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  title: { fontSize: 24, fontWeight: "700", color: colors.text },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  content: { marginTop: spacing.xl },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
});
