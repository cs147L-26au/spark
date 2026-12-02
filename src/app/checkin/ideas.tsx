import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { SparkMark } from "../../components/Logo";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { Icon } from "../../components/checkin/Icon";
import { useCheckinPerson } from "../../components/checkin/useCheckinSpace";
import { getMeetupIdeas } from "../../data/meetups";
import { useApp } from "../../state/AppStore";
import { checkinColors, font, radius, spacing } from "../../theme";

/** Step 10 — meetup ideas checklist, tailored to the space type. */
export default function CheckinIdeasScreen() {
  const router = useRouter();
  const { spaceId, space, person } = useCheckinPerson();
  const { addMeetup } = useApp();
  const ideas = useMemo(() => getMeetupIdeas(space?.type), [space?.type]);
  const [done, setDone] = useState<string[]>([]);

  const toggle = (idea: string) =>
    setDone((d) => (d.includes(idea) ? d.filter((x) => x !== idea) : [...d, idea]));

  const finish = () => {
    const record = addMeetup({
      spaceId,
      spaceName: space?.name ?? "",
      spaceType: space?.type ?? "",
      personId: person?.id ?? "",
      personName: person?.name ?? "Your spark",
      ideasCompleted: ideas.filter((i) => done.includes(i)),
      ideasTotal: ideas.length,
    });
    router.replace({ pathname: "/checkin/ended", params: { spaceId, meetupId: record.id } });
  };

  return (
    <CheckinScaffold
      title="Meetup ideas"
      showBack={false}
      spread
      titleAccessory={<SparkMark size={64} variant="energetic" />}
      footer={<CheckinButton label="Done with meetup" onPress={finish} />}
    >
      <View style={styles.list}>
        {ideas.map((idea) => {
          const checked = done.includes(idea);
          return (
            <Pressable
              key={idea}
              onPress={() => toggle(idea)}
              style={[styles.row, checked && styles.rowChecked]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              accessibilityLabel={idea}
            >
              <View style={[styles.box, checked && styles.boxChecked]}>
                {checked ? <Icon name="check" size={16} color={checkinColors.textOnPrimary} strokeWidth={2.6} /> : null}
              </View>
              <Text style={styles.label}>{idea}</Text>
            </Pressable>
          );
        })}
      </View>
    </CheckinScaffold>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderWidth: 1,
    borderColor: checkinColors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  rowChecked: { borderColor: checkinColors.primary, backgroundColor: checkinColors.tint },
  box: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: checkinColors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  boxChecked: { backgroundColor: checkinColors.primary, borderColor: checkinColors.primary },
  label: { ...font.body, color: checkinColors.ink, flex: 1 },
});
