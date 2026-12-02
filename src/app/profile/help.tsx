import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "../../components/ScreenHeader";
import { ListCard, ListRow } from "../../components/ListRow";
import { colors, spacing } from "../../theme";
import { ScreenBackground } from "../../components/ScreenBackground";

const TOPICS = [
  {
    label: "Groups",
    body: "In My Groups, use your solo calendar to plan on your own. Tap New group to invite friends and make plans on a shared calendar.",
  },
  {
    label: "Discover",
    body: "Browse nearby spaces in Discover to find places you'd like to visit or meet up.",
  },
  {
    label: "Checking in",
    body: "Open a space and tap Check in. After a quick selfie, you'll see who's there.",
  },
  {
    label: "Sparks",
    body: "Spark someone at the same space. If they spark back, go say hi!",
  },
];

export default function HelpScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <ScreenHeader title="Help & Feedback" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ListCard>
          {TOPICS.map((t, i) => (
            <ListRow key={t.label} first={i === 0} label={t.label} subtitle={t.body} />
          ))}
        </ListCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, gap: spacing.lg },
});
