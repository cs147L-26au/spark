import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckinScaffold, InfoLink } from "../../components/checkin/CheckinScaffold";
import {
  HIDDEN_INFO,
  InfoModal,
  LOCATION_INFO,
  PICTURE_INFO,
} from "../../components/checkin/InfoModal";
import { useCheckinParams } from "../../components/checkin/useCheckinSpace";
import { checkinColors, font, spacing } from "../../theme";

type InfoKey = "location" | "picture" | "hidden";
const INFO = { location: LOCATION_INFO, picture: PICTURE_INFO, hidden: HIDDEN_INFO };

const STEPS: { text: string; link: string; info: InfoKey }[] = [
  {
    text: "Verify you're at the check-in location. Depending on your location permissions, we may request a one-time use of your location.",
    link: "How is my location used?",
    info: "location",
  },
  {
    text: "Snap a selfie of yourself in the shared space. We'll only share this picture of you to users you spark and receive a spark from so that people know who they're meeting with.",
    link: "How is my picture used?",
    info: "picture",
  },
  {
    text: "Now, you can view other checked-in users and send sparks (meet up requests) based on your visibility settings.",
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
      footer={
        <CheckinButton
          label="Continue to check-in"
          onPress={() => router.push({ pathname: "/checkin/location", params: { spaceId } })}
        />
      }
    >
      {STEPS.map((s, i) => (
        <View key={s.info} style={styles.step}>
          <View style={styles.stepRow}>
            <View style={styles.num}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            <Text style={styles.stepText}>{s.text}</Text>
          </View>
          <InfoLink label={s.link} onPress={() => setOpen(s.info)} />
        </View>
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
  step: { gap: spacing.md, marginBottom: spacing.md },
  stepRow: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  num: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: checkinColors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  numText: { ...font.h2, fontSize: 24, color: checkinColors.icon },
  stepText: { ...font.caption, color: checkinColors.icon, flex: 1, lineHeight: 20 },
});
