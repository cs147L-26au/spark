import { useEffect } from "react";
import { StyleSheet, Text, Vibration } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { SparkHero } from "../../components/checkin/SparkHero";
import { useCheckinPerson } from "../../components/checkin/useCheckinSpace";
import { font } from "../../theme";

/**
 * Step 9 — find them. "The closer you are, the more your phone vibrates":
 * simulated with RN's built-in Vibration API (works in Expo Go) by buzzing
 * at a steadily shortening interval, as if you're closing the distance.
 */
export default function CheckinFindScreen() {
  const router = useRouter();
  const { spaceId, person } = useCheckinPerson();
  const name = person?.name ?? "them";

  useEffect(() => {
    let interval = 2400;
    let t: ReturnType<typeof setTimeout>;
    const pulse = () => {
      Vibration.vibrate(); // single short buzz
      interval = Math.max(700, interval - 250);
      t = setTimeout(pulse, interval);
    };
    t = setTimeout(pulse, 600);
    return () => {
      clearTimeout(t);
      Vibration.cancel();
    };
  }, []);

  const backToUsers = () => router.dismissTo({ pathname: "/checkin/users", params: { spaceId } });

  return (
    <CheckinScaffold
      title={`Find ${name}`}
      showBack={false}
      topSpacing
      footer={
        <>
          <CheckinButton
            label="Found them"
            onPress={() =>
              router.push({
                pathname: "/checkin/ideas",
                params: { spaceId, personId: person?.id ?? "" },
              })
            }
          />
          <CheckinButton label="Changed my mind" variant="secondary" onPress={backToUsers} />
        </>
      }
    >
      <Text style={styles.sub}>the closer you are, the more your phone vibrates</Text>
      <SparkHero decoration="sparkles" size={110} ground bounce />
    </CheckinScaffold>
  );
}

const styles = StyleSheet.create({
  sub: { ...font.body, marginTop: -4 },
});
