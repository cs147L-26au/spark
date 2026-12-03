import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { AnimatedIn } from "../../components/AnimatedIn";
import { Bounceable } from "../../components/Bounceable";
import { tapSelection } from "../../components/haptics";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { SparkMark } from "../../components/Logo";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { Icon } from "../../components/checkin/Icon";
import { useCheckinPerson } from "../../components/checkin/useCheckinSpace";
import { getMeetupIdeas } from "../../data/meetups";
import { useApp } from "../../state/AppStore";
import { checkinColors, colors, eventColors, font, radius, shadow, spacing } from "../../theme";

/** Step 10 — meetup ideas checklist, tailored to the space type. */
export default function CheckinIdeasScreen() {
  const router = useRouter();
  const { spaceId, space, person } = useCheckinPerson();
  const { addMeetup } = useApp();
  const ideas = useMemo(() => getMeetupIdeas(space?.type), [space?.type]);
  const [done, setDone] = useState<string[]>([]);

  const toggle = (idea: string) => {
    tapSelection();
    setDone((d) => (d.includes(idea) ? d.filter((x) => x !== idea) : [...d, idea]));
  };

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
        {ideas.map((idea, i) => {
          const checked = done.includes(idea);
          return (
            <AnimatedIn key={idea} index={i}>
              <Bounceable
                scaleTo={0.98}
                onPress={() => toggle(idea)}
                style={[styles.row, checked && styles.rowChecked]}
                accessibilityLabel={`${idea}${checked ? ", done" : ""}`}
                accessibilityState={{ selected: checked }}
              >
                <View style={[styles.box, checked && styles.boxChecked]}>
                  {checked ? <Icon name="check" size={16} color={checkinColors.textOnPrimary} strokeWidth={2.6} /> : null}
                </View>
                <Text style={styles.label}>{idea}</Text>
              </Bounceable>
            </AnimatedIn>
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
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadow.card,
  },
  rowChecked: { backgroundColor: eventColors.yellow },
  box: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: checkinColors.border,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  boxChecked: { backgroundColor: checkinColors.primary, borderColor: checkinColors.primary },
  label: { ...font.body, color: checkinColors.ink, flex: 1 },
});
