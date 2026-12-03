import { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { SparkMark } from "../../components/Logo";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { InterestChips, PhotoPlaceholder } from "../../components/checkin/People";
import { Confetti } from "../../components/Confetti";
import { celebrate } from "../../components/haptics";
import { useCheckinPerson } from "../../components/checkin/useCheckinSpace";
import { LiveStatus } from "../../components/checkin/LiveStatus";
import { liveStatusLine, useLiveMeetup } from "../../components/checkin/useLiveMeetup";
import { colors, font, radius, shadow, spacing } from "../../theme";

/** Step 8 — mutual spark: both people sparked each other, so photos are revealed. */
export default function CheckinMutualScreen() {
  const router = useRouter();
  const { spaceId, person, personId, isHere } = useCheckinPerson();
  const meetup = useLiveMeetup(spaceId, personId, isHere);
  const celebrated = useRef(false);

  // A mutual spark is the payoff of the whole flow — mark it with a haptic.
  useEffect(() => {
    if (celebrated.current || !person) return;
    celebrated.current = true;
    celebrate();
  }, [person]);

  if (!person) {
    return (
      <CheckinScaffold title="Spark not found">
        <CheckinButton label="Back to checked-in users" variant="secondary" onPress={() => router.back()} />
      </CheckinScaffold>
    );
  }

  return (
    <View style={styles.root}>
      <CheckinScaffold
        title={`You and ${person.name} both sparked each other!`}
        titleAccessory={<SparkMark size={96} variant="match" />}
        spread
        footer={
          <>
            <CheckinButton
              label={`Meet up with ${person.name}`}
              disabled={meetup.gone}
              onPress={() => {
                meetup.setStage("accepted");
                router.push({ pathname: "/checkin/find", params: { spaceId, personId: person.id } });
              }}
            />
            <CheckinButton
              label="Changed my mind"
              variant="secondary"
              onPress={() => {
                if (meetup.live) meetup.setStage("declined");
                router.back();
              }}
            />
          </>
        }
      >
        <View style={styles.card}>
          <Text style={styles.name}>{person.name}</Text>
          <PhotoPlaceholder initial={person.name[0]} color={person.color} width={240} />
          <InterestChips interests={person.interests} center />
        </View>
        {meetup.live ? (
          <LiveStatus
            text={liveStatusLine(person.name, meetup.theirs, meetup.gone)}
            highlight={meetup.theirs?.stage === "accepted"}
          />
        ) : null}
      </CheckinScaffold>
      <Confetti />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    ...shadow.card,
    padding: spacing.lg,
    gap: spacing.md,
    alignItems: "center",
  },
  name: { ...font.h2 },
});
