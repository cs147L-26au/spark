import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckOutButton } from "../../components/checkin/CheckOutButton";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { SparkHero } from "../../components/checkin/SparkHero";
import { useCheckinParams } from "../../components/checkin/useCheckinSpace";
import { meetupSummary } from "../../data/meetups";
import { useApp } from "../../state/AppStore";
import { colors, font, radius, shadow, spacing } from "../../theme";

/** Step 11 — meetup ended. */
export default function CheckinEndedScreen() {
  const router = useRouter();
  const { spaceId, space, meetupId } = useCheckinParams();
  const { meetups } = useApp();
  const meetup = meetups.find((m) => m.id === meetupId);

  const backToUsers = () => router.dismissTo({ pathname: "/checkin/users", params: { spaceId } });

  return (
    <CheckinScaffold
      title="Meetup ended"
      onBack={backToUsers}
      spread
      footer={
        <>
          <CheckinButton
            label="View as record"
            onPress={() =>
              router.push({ pathname: "/checkin/records", params: { spaceId, meetupId: meetupId ?? "" } })
            }
          />
          <CheckinButton label="Back to checked-in users" variant="secondary" onPress={backToUsers} />
          <CheckOutButton spaceId={spaceId} spaceName={space?.name} />
        </>
      }
    >
      <SparkHero decoration="notes" size={100} ground bounce />
      {meetup ? (
        <View style={styles.card}>
          <Text style={styles.title}>
            {meetup.personName}
            {meetup.spaceType ? ` · ${meetup.spaceType}` : ""}
          </Text>
          <Text style={styles.meta}>{meetupSummary(meetup)}</Text>
        </View>
      ) : null}
    </CheckinScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    backgroundColor: colors.card,
    ...shadow.card,
  },
  title: { ...font.label, fontSize: 16 },
  meta: { ...font.caption },
});
