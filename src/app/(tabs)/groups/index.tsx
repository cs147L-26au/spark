import { Button } from "../../../components/Button";
import { useState } from "react";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Logo } from "../../../components/Logo";
import { Icon } from "../../../components/Icon";
import { Toast } from "../../../components/Toast";
import { useTabBarSpace } from "../../../components/tabBarLayout";
import { PopupActions } from "../../../components/PopupActions";
import { useApp } from "../../../state/AppStore";
import { colors, font, radius, shadow, spacing } from "../../../theme";
import { groupFont, EditButton, GroupImage, GroupMembers, GroupsScreen, InviteActions, Panel, useGroupImages, useGroups } from "./_layout";

export default function MyGroups() {
  const router = useRouter();
  const { friends } = useApp();
  const { groups, pendingInvites, respondToInvite } = useGroups();
  const { images, setImage } = useGroupImages();
  const [editingImage, setEditingImage] = useState<string>();
  const [pickingImage, setPickingImage] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [joinedName, setJoinedName] = useState<string>();
  const tabBarSpace = useTabBarSpace();

  function closeImageEditor() {
    setImageError(false);
    setEditingImage(undefined);
  }

  async function chooseImage(id: string) {
    setPickingImage(true);
    setImageError(false);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
      if (!result.canceled && result.assets[0]) {
        setImage(id, result.assets[0].uri);
        closeImageEditor();
      }
    } catch {
      setImageError(true);
      setEditingImage(id);
    } finally {
      setPickingImage(false);
    }
  }

  function renderGroup(group: (typeof groups)[number]) {
    const photo = images[group.id];
    return (
      <View key={group.id} style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.hero} pointerEvents="none">
            <GroupImage uri={photo} edgeToEdge />
          </View>
          <View style={styles.body} pointerEvents="none">
            <View style={styles.titleRow}>
              <Text style={styles.cardTitle} numberOfLines={2} ellipsizeMode="tail">{group.name}</Text>
              <Icon name="chevron-right" size={16} color={colors.textSecondary} />
            </View>
            <Text style={styles.meta}>{memberLabel(group.memberIds.length)}</Text>
            <GroupMembers memberIds={group.memberIds} friends={friends} />
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={"Open " + group.name}
            onPress={() => router.push({ pathname: "/groups/calendar/[id]", params: { id: group.id } })}
            style={({ pressed }) => [StyleSheet.absoluteFill, pressed && styles.cardPressed]} />
          <View style={styles.photoAction}>
            {photo ? (
              <EditButton label={"Edit group image for " + group.name} onPress={() => setEditingImage(group.id)} />
            ) : (
              <Pressable accessibilityRole="button" accessibilityLabel={"Add a photo for " + group.name}
                disabled={pickingImage} hitSlop={spacing.md} onPress={() => chooseImage(group.id)}
                style={styles.addPhoto}>
                <Icon name="plus" size={18} />
              </Pressable>
            )}
          </View>
        </View>
      </View>
    );
  }

  function confirmDecline(invite: (typeof pendingInvites)[number]) {
    Alert.alert(
      "Decline this invite?",
      "The other group members won't see that you declined.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, decline", style: "destructive", onPress: () => respondToInvite(invite, false) },
      ]
    );
  }

  return <GroupsScreen home overlay={
    <Toast message={`Successfully joined ${joinedName ?? "the group"}!`} visible={!!joinedName}
      onHide={() => setJoinedName(undefined)} bottomOffset={tabBarSpace} />
  }>
    <View style={styles.logo}><Logo width={96} /></View>
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.pageTitle}>My Groups</Text>
      <Button size="compact" label="New group" trailingIcon="plus" onPress={() => router.push("/groups/new")} />
    </View>
    {pendingInvites.length > 0 && <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Pending invites</Text>
      {pendingInvites.map((invite) => {
        const inviterName = friends.find(({ id }) => id === invite.inviterId)?.name.split(" ")[0] ?? "A friend";
        return (
          <View key={invite.id} style={styles.card}>
            <View style={styles.cardContent}>
              <View style={styles.inviteBody}>
                <Text style={styles.inviteTitle} numberOfLines={2} ellipsizeMode="tail">
                  {inviterName} has invited you to {invite.name}!
                </Text>
                <Text style={styles.meta}>{memberLabel(invite.memberIds.length)}</Text>
                <GroupMembers memberIds={invite.memberIds} friends={friends} />
              </View>
              <InviteActions decline={() => confirmDecline(invite)} accept={() => {
                respondToInvite(invite, true);
                setJoinedName(invite.name);
              }} />
            </View>
          </View>
        );
      })}
    </View>}
    <View style={styles.section}>
      {pendingInvites.length > 0 && <Text accessibilityRole="header" style={styles.sectionTitle}>Your groups</Text>}
      {groups.map(renderGroup)}
    </View>
    {editingImage && <Panel title="Group photo" close={() => { if (!pickingImage) closeImageEditor(); }}>
      {imageError && <Text accessibilityLiveRegion="polite" style={groupFont.muted}>Couldn’t open your photo library. Try again.</Text>}
      <PopupActions>
        {images[editingImage] && <Button size="compact" label="Remove photo" variant="secondary" disabled={pickingImage} onPress={() => {
          setImage(editingImage);
          closeImageEditor();
        }} />}
        <Button size="compact" label="Choose photo" disabled={pickingImage} onPress={() => chooseImage(editingImage)} />
      </PopupActions>
    </Panel>}
  </GroupsScreen>;
}

function memberLabel(count: number) {
  return count + (count === 1 ? " member" : " members");
}

const styles = StyleSheet.create({
  logo: { alignItems: "center" },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
  pageTitle: { ...font.h1, flex: 1, color: colors.text },
  section: { marginTop: spacing.md, gap: spacing.md },
  sectionTitle: { ...font.h2, color: colors.text },
  card: { ...shadow.card, backgroundColor: colors.card, borderRadius: radius.lg },
  cardContent: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  cardPressed: { backgroundColor: colors.primaryTint, opacity: 0.28 },
  hero: { aspectRatio: 2 },
  body: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, gap: spacing.xs },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  cardTitle: { ...font.title, flex: 1, fontWeight: "700" },
  meta: { ...font.caption, color: colors.textSecondary },
  inviteBody: { padding: spacing.md, gap: spacing.xs },
  inviteTitle: { ...font.title, fontWeight: "700" },
  photoAction: {
    position: "absolute", top: spacing.sm, right: spacing.sm,
    borderRadius: radius.pill, backgroundColor: colors.card,
  },
  addPhoto: { padding: spacing.xs },
});
