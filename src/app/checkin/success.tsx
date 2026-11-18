import { useEffect, useRef } from "react";
import { StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { SparkHero } from "../../components/checkin/SparkHero";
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
  }, [spaceId, isCheckedIn, toggleCheckIn]);

  return (
    <CheckinScaffold
      title="You've successfully checked in!"
      topSpacing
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
  );
}

const styles = StyleSheet.create({
  body: { ...font.body, fontSize: 17, lineHeight: 25, color: checkinColors.icon },
});
