import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { SparkHero } from "../../components/checkin/SparkHero";
import { useCheckinParams } from "../../components/checkin/useCheckinSpace";
import { useApp } from "../../state/AppStore";
import { checkinColors, font } from "../../theme";

/** Step 1 — first-time intro gate. Returning users skip straight to verification. */
export default function CheckinIntroScreen() {
  const router = useRouter();
  const { spaceId } = useCheckinParams();
  const { hasSeenCheckinIntro, markCheckinIntroSeen } = useApp();
  // Read the flag once on mount so marking it seen below doesn't redirect us mid-screen.
  const [skip] = useState(hasSeenCheckinIntro);

  if (skip) {
    return <Redirect href={{ pathname: "/checkin/location", params: { spaceId } }} />;
  }

  const go = (pathname: "/checkin/how" | "/checkin/location") => {
    markCheckinIntroSeen();
    router.push({ pathname, params: { spaceId } });
  };

  return (
    <CheckinScaffold
      title="It seems this is your first time checking in!"
      spread
      footer={
        <>
          <CheckinButton label="Yes, I want an introduction" onPress={() => go("/checkin/how")} />
          <CheckinButton
            label="No, continue to check-in"
            variant="secondary"
            onPress={() => go("/checkin/location")}
          />
        </>
      }
    >
      <SparkHero decoration="notes" size={110} />
      <Text style={styles.body}>
        We're so excited you're here! We'd like to give you a rundown of how shared space
        check-ins actually work.
      </Text>
    </CheckinScaffold>
  );
}

const styles = StyleSheet.create({
  // Standard body text, same as onboarding subtitles.
  body: { ...font.body, lineHeight: 22, color: checkinColors.icon },
});
