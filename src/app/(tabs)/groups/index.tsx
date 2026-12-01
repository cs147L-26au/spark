import { useState } from "react";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Icon } from "../../../components/Icon";
import { Button } from "../../../components/Button";
import { Toast } from "../../../components/Toast";
import { useTabBarSpace } from "../../../components/tabBarLayout";
import { useApp } from "../../../state/AppStore";
import { colors, radius, spacing } from "../../../theme";
import { groupFont, EditButton, GroupImage, GroupMembers, GroupsScreen, GroupsTitle, Pager, Panel, Pill, ui, useGroupImages, useGroups } from "./_layout";

const PAGE_SIZE = 3;

export default function MyGroups() {
  const router = useRouter();
  const { friends, createGroup } = useApp();
  const { groups, pendingInvites, respondToInvite } = useGroups();
  const { images, setImage } = useGroupImages();
  const [page, setPage] = useState(0);
  const [invitePage, setInvitePage] = useState(0);
  const [editingImage, setEditingImage] = useState<string>();
  const [pickingImage, setPickingImage] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [joinedName, setJoinedName] = useState<string>();
  const tabBarSpace = useTabBarSpace();
  const currentInvitePage = Math.min(invitePage, Math.max(0, pendingInvites.length - 1));
  const invite = pendingInvites[currentInvitePage];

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
    } finally {
      setPickingImage(false);
    }
  }

  function groupCard(group: { id: string; name: string; memberIds: string[] }, actions?: React.ReactNode, title = group.name) {
    const open = () => router.push({ pathname: "/groups/calendar/[id]", params: { id: group.id } });
    return <View key={group.id} style={[ui.card, actions ? styles.invitedCard : ui.blueSurface]}>
      {!actions && <Pressable accessibilityRole="button" accessibilityLabel={`Open ${group.name}`} onPress={open}
        style={({ pressed }) => [StyleSheet.absoluteFill, pressed && styles.cardPressed]} />}
      <View style={[styles.group, actions ? styles.invitedHeader : undefined]} pointerEvents={actions ? "auto" : "box-none"}>
        <View style={styles.thumbnail} pointerEvents={actions ? "auto" : "box-none"}>
          <View style={ui.flex} pointerEvents="none"><GroupImage key={images[group.id]} uri={images[group.id]} /></View>
          {!actions && <View style={ui.cornerEdit}>
            <EditButton label={`Edit group image for ${group.name}`} onPress={() => setEditingImage(group.id)} />
          </View>}
        </View>
        <View style={styles.info} pointerEvents={actions ? "auto" : "none"}>
          <View style={ui.row}>
            <Text style={[groupFont.label, ui.flex]}>{title}</Text>
            {!actions && <Icon name="chevron-right" size={16} color={colors.primaryDark} />}
          </View>
          <Text style={groupFont.muted}>{group.memberIds.length} {group.memberIds.length === 1 ? "member" : "members"}</Text>
          <View style={styles.members}><GroupMembers memberIds={group.memberIds} friends={friends} /></View>
        </View>
      </View>
      {actions && <View style={[ui.row, ui.inviteFooter, styles.inviteActions]}>{actions}</View>}
    </View>;
  }

  function answerInvite(accept: boolean) {
    if (!invite) return;
    respondToInvite(invite, accept);
    setInvitePage(Math.min(currentInvitePage, Math.max(0, pendingInvites.length - 2)));
    if (accept) {
      setPage(0);
      setJoinedName(invite.name);
    }
  }

  function confirmDecline() {
    Alert.alert(
      "Decline this invite?",
      "The other group members won't see that you declined.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, decline", style: "destructive", onPress: () => answerInvite(false) },
      ]
    );
  }

  const inviterName = invite && (friends.find((f) => f.id === invite.inviterId)?.name.split(" ")[0] ?? "A friend");

  return <GroupsScreen home overlay={
    <Toast message={`Successfully joined ${joinedName ?? "the group"}!`} visible={!!joinedName}
      onHide={() => setJoinedName(undefined)} bottomOffset={tabBarSpace} />
  }>
    <View style={styles.heading}>
      <GroupsTitle action={<Pill label="New Group" trailingIcon="plus" onPress={() => {
        const id = createGroup();
        setPage(Math.floor(groups.length / PAGE_SIZE));
        router.push({ pathname: "/groups/calendar/[id]", params: { id } });
      }} />}>My Groups</GroupsTitle>
    </View>
    {invite && <View style={styles.invites}>
      {groupCard(invite, <>
        <Button label="Decline invite" variant="secondary" style={styles.inviteButton} onPress={confirmDecline} />
        <Button label="Accept invite" style={styles.inviteButton} onPress={() => answerInvite(true)} />
      </>, `${inviterName} has invited you to ${invite.name}!`)}
      <Pager page={currentInvitePage} count={pendingInvites.length} onChange={setInvitePage} />
    </View>}
    {groups.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((group) => groupCard(group))}
    <Pager page={page} count={Math.max(1, Math.ceil(groups.length / PAGE_SIZE))} onChange={setPage} />
    {editingImage && <Panel close={() => { if (!pickingImage) closeImageEditor(); }} field={
      <View style={[ui.row, ui.wrap]}>
        <Pill label="Choose photo" disabled={pickingImage} onPress={() => chooseImage(editingImage)} />
        {images[editingImage] && <Pill label="Remove image" disabled={pickingImage} onPress={() => {
          setImage(editingImage);
          closeImageEditor();
        }} />}
      </View>
    }>
      {imageError && <Text accessibilityLiveRegion="polite" style={groupFont.muted}>Couldn’t open your photo library. Try again.</Text>}
    </Panel>}
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  cardPressed: { backgroundColor: colors.tagBlueBg, borderRadius: radius.lg },
  heading: { marginBottom: spacing.xl },
  invitedCard: { overflow: "hidden", padding: 0, gap: 0 },
  invitedHeader: { padding: spacing.lg },
  group: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  thumbnail: { width: "44%", flexShrink: 1, aspectRatio: 1.05 },
  info: { flex: 1, justifyContent: "center", gap: spacing.xs },
  members: { marginTop: spacing.sm },
  invites: { marginBottom: spacing.xl, gap: spacing.md },
  inviteActions: { gap: spacing.md },
  inviteButton: { flex: 1 },
});
