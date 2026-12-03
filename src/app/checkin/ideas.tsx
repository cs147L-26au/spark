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
import { LiveStatus } from "../../components/checkin/LiveStatus";
import { liveStatusLine, useLiveMeetup } from "../../components/checkin/useLiveMeetup";
import { getMeetupIdeas } from "../../data/meetups";
import { useApp } from "../../state/AppStore";
import { checkinColors, colors, eventColors, font, radius, shadow, spacing } from "../../theme";

/** Step 10 — meetup ideas checklist, tailored to the space type. */
export default function CheckinIdeasScreen() {
  const router = useRouter();
  const { spaceId, space, person, personId, isHere } = useCheckinPerson();
  const meetup = useLiveMeetup(spaceId, personId, isHere);
  const partnerName = person?.name ?? "Your spark";
  // Ideas the other phone checked off (live people only).
  const theirIdeas = meetup.theirs?.ideas ?? [];
  const { addMeetup } = useApp();
  const ideas = useMemo(() => getMeetupIdeas(space?.type), [space?.type]);
  const [done, setDone] = useState<string[]>([]);

  const toggle = (idea: string) => {
    tapSelection();
    const next = done.includes(idea) ? done.filter((x) => x !== idea) : [...done, idea];
    setDone(next);
    if (meetup.live) meetup.setIdeas(next);
  };

  const finish = () => {
    if (meetup.live) meetup.setStage("ended");
    const record = addMeetup({
      spaceId,
      spaceName: space?.name ?? "",
      spaceType: space?.type ?? "",
      personId: personId ?? "",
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
      {meetup.live ? (
        <LiveStatus
          text={liveStatusLine(
            partnerName,
            meetup.theirs?.stage === "found" || meetup.theirs?.stage === "accepted" ? null : meetup.theirs,
            meetup.gone,
            `You're meeting up with ${partnerName}. Check off ideas together.`
          )}
        />
      ) : null}
      <View style={styles.list}>
        {ideas.map((idea, i) => {
          const checked = done.includes(idea);
          const theyChecked = theirIdeas.includes(idea);
          return (
            <AnimatedIn key={idea} index={i}>
              <Bounceable
                scaleTo={0.98}
                onPress={() => toggle(idea)}
                style={[styles.row, checked && styles.rowChecked]}
                accessibilityLabel={`${idea}${checked ? ", done" : ""}${theyChecked ? `, ${partnerName} checked this` : ""}`}
                accessibilityState={{ selected: checked }}
              >
                <View style={[styles.box, checked && styles.boxChecked]}>
                  {checked ? <Icon name="check" size={16} color={checkinColors.textOnPrimary} strokeWidth={2.6} /> : null}
                </View>
                <View style={styles.labelCol}>
                  <Text style={styles.label}>{idea}</Text>
                  {theyChecked ? (
                    <Text style={styles.partner}>{partnerName} checked this</Text>
                  ) : null}
                </View>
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
  labelCol: { flex: 1, gap: 2 },
  label: { ...font.body, color: checkinColors.ink },
  partner: { ...font.caption, color: checkinColors.textSubtle },
});
