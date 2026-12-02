import { useRef, useState } from "react";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../../components/Button";
import { PopupActions } from "../../../components/PopupActions";
import { useApp } from "../../../state/AppStore";
import { colors, radius, spacing } from "../../../theme";
import { FriendRow, groupFont, Panel } from "./_layout";

export default function NewGroup() {
  const router = useRouter();
  const { onboarding, friends, createGroup } = useApp();
  const firstName = onboarding.name.trim().split(/\s+/)[0] || "Jane";
  const defaultName = `${firstName}'s new group`;
  const [name, setName] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const saved = useRef(false);

  const close = () => router.dismissTo("/groups");
  function save() {
    if (saved.current) return;
    saved.current = true;
    const id = createGroup({ name: name.trim() || defaultName, memberIds });
    router.replace({ pathname: "/groups/calendar/[id]", params: { id } });
  }

  return <Panel title="New group" close={close}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.fields} keyboardShouldPersistTaps="handled">
      <View style={styles.field}>
        <Text accessibilityRole="header" style={groupFont.label}>Group name</Text>
        <TextInput accessibilityLabel="Group name" value={name} onChangeText={setName}
          placeholder={defaultName} placeholderTextColor={colors.textMuted} maxLength={60}
          returnKeyType="done" style={[styles.input, styles.nameInput]} />
      </View>
      <View style={styles.field}>
        <Text accessibilityRole="header" style={groupFont.label}>Who do you want to invite?</Text>
        {friends.map(({ id }) => (
          <FriendRow key={id} id={id} added={memberIds.includes(id)}
            onPress={() => setMemberIds((current) => current.includes(id)
              ? current.filter((memberId) => memberId !== id) : [...current, id])} />
        ))}
        {friends.length === 0 && <Text style={groupFont.muted}>No friends to invite yet.</Text>}
      </View>
    </ScrollView>
    <PopupActions>
      <Button size="compact" variant="secondary" label="Create group" onPress={save} />
    </PopupActions>
  </Panel>;
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 1 },
  fields: { gap: spacing.lg },
  field: { gap: spacing.sm },
  input: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
  nameInput: { ...groupFont.subtitle, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, minHeight: 52 },
});
