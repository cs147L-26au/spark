import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "../../components/ScreenHeader";
import { ListCard, ListRow } from "../../components/ListRow";
import { colors, spacing } from "../../theme";
import { ScreenBackground } from "../../components/ScreenBackground";

const TOPICS = [
  {
    label: "Planning with Spark",
    body: "Open a group and tap New Plan. Pick an activity to see spaces nearby.",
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
