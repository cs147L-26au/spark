import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Icon } from "./Icon";
import { checkinColors, colors, font, spacing } from "../../theme";
import { ScreenBackground } from "../ScreenBackground";

/**
 * Stepped layout for the check-in flow. Mirrors OnboardingScaffold (same back
 * chevron, gutters, footer) but without the step progress bar, and with a
 * free-form footer so screens can stack primary + secondary buttons.
 */
export function CheckinScaffold({
  title,
  titleAccessory,
  children,
  footer,
  showBack = true,
  onBack,
  scroll = true,
  topSpacing = false,
}: {
  title: string;
  /** Rendered to the right of the title (e.g. a mascot). */
  titleAccessory?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  showBack?: boolean;
  onBack?: () => void;
  scroll?: boolean;
  /** Push the title down (centered "moment" screens). */
  topSpacing?: boolean;
}) {
  const router = useRouter();
  const Body = scroll ? ScrollView : View;
  const bodyProps = scroll
    ? { contentContainerStyle: styles.scrollContent, showsVerticalScrollIndicator: false }
    : { style: styles.staticBody };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <View style={styles.header}>
        {showBack ? (
          <Pressable
            hitSlop={12}
            onPress={onBack ?? (() => router.back())}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Icon name="chevronLeft" color={checkinColors.ink} />
          </Pressable>
        ) : (
          <View style={styles.backBtn} />
        )}
      </View>

      <Body {...bodyProps}>
        <View style={[styles.titleRow, topSpacing && styles.titleRowSpaced]}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {titleAccessory}
        </View>
        {children}
      </Body>

      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

/** Underlined "ⓘ How is my location used?" link that opens an info modal. */
export function InfoLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      style={styles.infoLink}
      accessibilityRole="link"
      accessibilityLabel={label}
    >
      <Icon name="info" size={18} color={checkinColors.link} />
      <Text style={styles.infoLinkText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
  backBtn: { width: 32, height: 28, justifyContent: "center" },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  staticBody: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  titleRowSpaced: { marginTop: spacing.xxl * 2 },
  title: { ...font.h1, color: checkinColors.ink, flex: 1, lineHeight: 34 },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  infoLink: { flexDirection: "row", alignItems: "center", gap: spacing.sm, alignSelf: "flex-start" },
  infoLinkText: {
    fontSize: 14,
    color: checkinColors.link,
    textDecorationLine: "underline",
  },
});
