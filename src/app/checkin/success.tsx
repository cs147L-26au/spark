import { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { SparkHero } from "../../components/checkin/SparkHero";
import { Confetti } from "../../components/Confetti";
import { celebrate } from "../../components/haptics";
import { useCheckinParams } from "../../components/checkin/useCheckinSpace";
import { useApp } from "../../state/AppStore";
import { checkinColors, font } from "../../theme";

/** Step 5 — checked in! This is where the existing check-in flag is set. */
export default function CheckinSuccessScreen() {
  const router = useRouter();
  const { spaceId, space } = useCheckinParams();
  const { isCheckedIn, toggleCheckIn } = useApp();
  const done = useRef(false);

  useEffect(() => {
    if (done.current || !spaceId) return;
    done.current = true;
    // toggleCheckIn flips the flag, so only call it if we aren't already checked in.
    if (!isCheckedIn(spaceId)) toggleCheckIn(spaceId);
    // Celebrate the moment: success haptic + a confetti burst (both no-op /
    // skip when the device/OS can't play them — see haptics.ts / Confetti).
    celebrate();
  }, [spaceId, isCheckedIn, toggleCheckIn]);

  return (
    <View style={styles.root}>
      <CheckinScaffold
        title="You've successfully checked in!"
        spread
        onBack={() => router.dismissTo({ pathname: "/space/[id]", params: { id: spaceId } })}
        footer={
          <CheckinButton
            label="View checked-in users"
            onPress={() => router.replace({ pathname: "/checkin/users", params: { spaceId } })}
          />
        }
      >
        <SparkHero decoration="sparkles" size={110} bounce />
        <Text style={styles.body}>
          Now that you've checked in to {space?.name ?? "this space"}, you can view and meet with
          other checked-in users.
        </Text>
      </CheckinScaffold>
      <Confetti />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // Standard body text, same as onboarding subtitles.
  body: { ...font.body, lineHeight: 22, color: checkinColors.icon },
});
