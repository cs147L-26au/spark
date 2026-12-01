import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { SparkMark } from "../../components/Logo";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { InterestChips, PhotoPlaceholder } from "../../components/checkin/People";
import { useCheckinPerson } from "../../components/checkin/useCheckinSpace";
import { checkinColors, font, radius, spacing } from "../../theme";

/** Step 8 — mutual spark: both people sparked each other, so photos are revealed. */
export default function CheckinMutualScreen() {
  const router = useRouter();
  const { spaceId, person } = useCheckinPerson();

  if (!person) {
    return (
      <CheckinScaffold title="Spark not found">
        <CheckinButton label="Back to checked-in users" variant="secondary" onPress={() => router.back()} />
      </CheckinScaffold>
    );
  }

  return (
    <CheckinScaffold
      title={`You and ${person.name} both sparked each other!`}
      titleAccessory={<SparkMark size={96} variant="match" />}
      footer={
        <>
          <CheckinButton
            label={`Meet up with ${person.name}`}
            onPress={() =>
              router.push({ pathname: "/checkin/find", params: { spaceId, personId: person.id } })
            }
          />
          <CheckinButton label="Changed my mind" variant="secondary" onPress={() => router.back()} />
        </>
      }
    >
      <View style={styles.card}>
        <Text style={styles.name}>{person.name}</Text>
        <PhotoPlaceholder initial={person.name[0]} color={person.color} width={240} />
        <InterestChips interests={person.interests} center />
      </View>
    </CheckinScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: checkinColors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    alignItems: "center",
  },
  name: { ...font.h2 },
});
