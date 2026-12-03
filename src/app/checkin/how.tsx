import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { AnimatedIn } from "../../components/AnimatedIn";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckinScaffold, InfoLink } from "../../components/checkin/CheckinScaffold";
import {
  HIDDEN_INFO,
  InfoModal,
  LOCATION_INFO,
  PICTURE_INFO,
} from "../../components/checkin/InfoModal";
import { SparkHero } from "../../components/checkin/SparkHero";
import { useCheckinParams } from "../../components/checkin/useCheckinSpace";
import { checkinColors, colors, font, radius, shadow, spacing } from "../../theme";

type InfoKey = "location" | "picture" | "hidden";
const INFO = { location: LOCATION_INFO, picture: PICTURE_INFO, hidden: HIDDEN_INFO };

const STEPS: { text: string; link: string; info: InfoKey }[] = [
  {
    text: "Confirm you're at the space. We may ask for your location once.",
    link: "How is my location used?",
    info: "location",
  },
  {
    text: "Take a quick selfie. We may ask for camera access. Only people you match with will see it.",
    link: "How is my picture used?",
    info: "picture",
  },
  {
    text: "See who else is here and send sparks (meetup requests).",
    link: "About hidden users & visibility settings",
    info: "hidden",
  },
];

/** Step 2 — how shared space check-ins work. */
export default function CheckinHowScreen() {
  const router = useRouter();
  const { spaceId } = useCheckinParams();
  const [open, setOpen] = useState<InfoKey | null>(null);

  return (
    <CheckinScaffold
      title="How shared space check-ins work"
      spread
      // One page: sized to fit without scrolling.
      scroll={false}
      footer={
        <CheckinButton
          label="Continue to check-in"
          onPress={() => router.push({ pathname: "/checkin/location", params: { spaceId } })}
        />
      }
    >
      <SparkHero decoration="none" size={90} ground bounce />

      {STEPS.map((s, i) => (
        <AnimatedIn key={s.info} index={i + 1} style={styles.step}>
          <View style={styles.stepRow}>
            <View style={styles.num}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            <Text style={styles.stepText}>{s.text}</Text>
          </View>
          <InfoLink label={s.link} onPress={() => setOpen(s.info)} />
        </AnimatedIn>
      ))}

      <InfoModal
        visible={open !== null}
        title={open ? INFO[open].title : ""}
        rows={open ? INFO[open].rows : []}
        onClose={() => setOpen(null)}
      />
    </CheckinScaffold>
  );
}

const styles = StyleSheet.create({
  step: { gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.card, ...shadow.card },
  stepRow: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  num: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: checkinColors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  numText: { ...font.h2, fontSize: 24, color: colors.tagYellowText },
  // Slightly smaller than before (was 17/24) so the page fits without scrolling.
  stepText: { ...font.body, fontSize: 16, lineHeight: 22, color: checkinColors.icon, flex: 1 },
});
