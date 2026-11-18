import { StyleSheet, Text, View } from "react-native";
import { CheckinScaffold } from "../../components/checkin/CheckinScaffold";
import { Icon } from "../../components/checkin/Icon";
import { useCheckinParams } from "../../components/checkin/useCheckinSpace";
import { meetupSummary } from "../../data/meetups";
import { useApp } from "../../state/AppStore";
import { checkinColors, colors, font, radius, spacing } from "../../theme";

/** "View as record" — your past meetups (in-memory, resets on reload). */
export default function CheckinRecordsScreen() {
  const { meetupId } = useCheckinParams();
  const { meetups } = useApp();

  return (
    <CheckinScaffold title="Meetup records">
      {meetups.length === 0 ? (
        <Text style={styles.empty}>No meetups yet. Spark someone to get started!</Text>
      ) : null}

      {meetups.map((m) => {
        const highlight = m.id === meetupId;
        return (
          <View key={m.id} style={[styles.card, highlight && styles.cardHighlight]}>
            <Text style={styles.title}>
              {m.personName}
              {m.spaceName ? ` · ${m.spaceName}` : ""}
            </Text>
            <Text style={styles.meta}>{meetupSummary(m)}</Text>
            {m.ideasCompleted.length > 0 ? (
              <View style={styles.ideas}>
                {m.ideasCompleted.map((idea) => (
                  <View key={idea} style={styles.idea}>
                    <Icon name="check" size={16} color={colors.success} strokeWidth={2.4} />
                    <Text style={styles.ideaText}>{idea}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.meta}>No ideas checked off — just good conversation.</Text>
            )}
          </View>
        );
      })}
    </CheckinScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: checkinColors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  cardHighlight: { borderColor: checkinColors.primary },
  title: { ...font.label, fontSize: 16 },
  meta: { ...font.caption },
  ideas: { marginTop: spacing.sm, gap: spacing.xs },
  idea: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  ideaText: { ...font.caption, color: checkinColors.ink, flex: 1 },
  empty: { ...font.caption, textAlign: "center", paddingVertical: spacing.xl },
});
