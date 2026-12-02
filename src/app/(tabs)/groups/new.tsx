import { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../../components/Button";
import { useApp } from "../../../state/AppStore";
import { colors, radius, spacing } from "../../../theme";
import { groupFont, FriendRow, GroupsScreen, GroupsTitle, InviteDialog, ui } from "./_layout";

/** Shown when the user hasn't entered a name (matches Home's greeting). */
const PLACEHOLDER_FIRST_NAME = "Jane";

/**
 * New group: just a name, friends, and a description. Plans and the calendar
 * come later, on the group's own page.
 */
export default function NewGroup() {
  const router = useRouter();
  const { onboarding, friends, createGroup } = useApp();
  const firstName = onboarding.name.trim().split(" ")[0] || PLACEHOLDER_FIRST_NAME;
  const defaultName = `${firstName}'s new group`;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [inviting, setInviting] = useState(false);
  const toggleMember = (id: string) => setMemberIds((current) => current.includes(id)
    ? current.filter((entry) => entry !== id) : [...current, id]);

  function save() {
    // An empty name falls back to the default shown as the placeholder.
    const id = createGroup({ name: name.trim() || defaultName, memberIds, description });
    router.replace({ pathname: "/groups/calendar/[id]", params: { id } });
  }

  return <GroupsScreen back="My Groups">
    <GroupsTitle>New group</GroupsTitle>
    <Text style={[groupFont.muted, styles.hint]}>You can change all of this later.</Text>

    <View style={styles.section}>
      <Text accessibilityRole="header" style={groupFont.label}>Name</Text>
      <TextInput accessibilityLabel="Group name" value={name} onChangeText={setName} placeholder={defaultName}
        placeholderTextColor={colors.textMuted} maxLength={60} returnKeyType="done"
        cursorColor={colors.primary} selectionColor={colors.primary} style={[styles.card, styles.nameInput]} />
    </View>

    <View style={styles.section}>
      <View style={ui.row}>
        <Text accessibilityRole="header" style={[groupFont.label, ui.flex]}>Friends</Text>
        <Button size="compact" label="Add friends" variant="secondary" trailingIcon="plus" onPress={() => setInviting(true)} />
      </View>
      {memberIds.length === 0
        ? <Text style={groupFont.muted}>No friends added yet. Add some to plan together.</Text>
        : friends.filter(({ id }) => memberIds.includes(id)).map(({ id }) => (
          <FriendRow key={id} id={id} added addedLabel="Added!" onPress={() => toggleMember(id)} />
        ))}
    </View>

    <View style={styles.section}>
      <Text accessibilityRole="header" style={groupFont.label}>Description</Text>
      <TextInput accessibilityLabel="Group description" value={description} onChangeText={setDescription}
        placeholder="What's this group about?" placeholderTextColor={colors.textMuted} multiline maxLength={200}
        cursorColor={colors.primary} selectionColor={colors.primary} style={[styles.card, styles.description]} />
    </View>

    <View style={styles.saveArea}>
      <Button label="Save group" onPress={save} />
    </View>

    {inviting && <InviteDialog selected={memberIds} invite={toggleMember} addedLabel="Added!"
      close={() => setInviting(false)} />}
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  hint: { marginTop: spacing.xs },
  section: { gap: spacing.sm, marginTop: spacing.xl },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
  nameInput: { ...groupFont.subtitle, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, minHeight: 52 },
  description: { ...groupFont.body, minHeight: 96, padding: spacing.lg, textAlignVertical: "top" },
  saveArea: { marginTop: spacing.xxl },
});
