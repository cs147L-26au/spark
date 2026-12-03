import { useEffect } from "react";
import { Vibration } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { SparkHero } from "../../components/checkin/SparkHero";
import { useCheckinPerson } from "../../components/checkin/useCheckinSpace";
import { LiveStatus } from "../../components/checkin/LiveStatus";
import { liveStatusLine, useLiveMeetup } from "../../components/checkin/useLiveMeetup";

/**
 * Step 9 — find them. "The closer you are, the more your phone vibrates":
 * simulated with RN's built-in Vibration API (works in Expo Go) by buzzing
 * at a steadily shortening interval, as if you're closing the distance.
 */
export default function CheckinFindScreen() {
  const router = useRouter();
  const { spaceId, person, personId, isHere } = useCheckinPerson();
  const name = person?.name ?? "them";
  const meetup = useLiveMeetup(spaceId, personId, isHere);
  const theirStage = meetup.theirs?.stage;
  const partnerOut = meetup.gone || theirStage === "declined" || theirStage === "ended";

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

  const backToUsers = () => {
    if (meetup.live && !partnerOut) meetup.setStage("declined");
    router.dismissTo({ pathname: "/checkin/users", params: { spaceId } });
  };

  return (
    <CheckinScaffold
      title={`Find ${name}`}
      showBack={false}
      spread
      subtitle="The closer you are, the more your phone vibrates."
      footer={
        <>
          {partnerOut ? (
            <CheckinButton label="Back to checked-in users" onPress={backToUsers} />
          ) : (
            <>
              <CheckinButton
                label="Found them"
                onPress={() => {
                  meetup.setStage("found");
                  router.push({
                    pathname: "/checkin/ideas",
                    params: { spaceId, personId: personId ?? "" },
                  });
                }}
              />
              <CheckinButton label="Changed my mind" variant="secondary" onPress={backToUsers} />
            </>
          )}
        </>
      }
    >
      <SparkHero decoration="sparkles" size={110} ground bounce />
      {meetup.live ? (
        <LiveStatus
          text={liveStatusLine(name, meetup.theirs, meetup.gone, `Waiting for ${name} to say yes.`)}
          highlight={theirStage === "found"}
        />
      ) : null}
    </CheckinScaffold>
  );
}
