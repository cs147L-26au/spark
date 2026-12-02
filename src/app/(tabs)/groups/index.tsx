import { Button } from "../../../components/Button";
import { useState } from "react";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { Logo } from "../../../components/Logo";
import { Toast } from "../../../components/Toast";
import { useTabBarSpace } from "../../../components/tabBarLayout";
import { PopupActions } from "../../../components/PopupActions";
import { useApp } from "../../../state/AppStore";
import { colors, font, shadowSpace, spacing } from "../../../theme";
import { DeclineInvitePanel, groupFont, GroupCard, GroupsScreen, Icon as IconButton, InviteCard, Panel, useGroupImages, useGroups, type PendingInvite } from "./_layout";

export default function MyGroups() {
  const router = useRouter();
  const { friends } = useApp();
  const { groups, pendingInvites, respondToInvite } = useGroups();
  const { images, setImage } = useGroupImages();
  const [editingImage, setEditingImage] = useState<string>();
  const [pickingImage, setPickingImage] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [joinedName, setJoinedName] = useState<string>();
  const [declining, setDeclining] = useState<PendingInvite>();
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
    return (
      <GroupCard key={group.id} group={group} friends={friends} photo={images[group.id]}
        onOpen={() => router.push({ pathname: "/groups/calendar/[id]", params: { id: group.id } })}
        onAddPhoto={pickingImage ? undefined : () => chooseImage(group.id)}
        photoAction={<IconButton glyph="image" label={"Change group photo for " + group.name}
          onPress={() => setEditingImage(group.id)} />} />
    );
  }

  return <GroupsScreen home overlay={
    <Toast message={`Successfully joined ${joinedName ?? "the group"}!`} visible={!!joinedName}
      onHide={() => setJoinedName(undefined)} bottomOffset={tabBarSpace} />
  }>
    <View style={styles.logo}><Logo width={96} /></View>
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.pageTitle}>My Groups</Text>
      <Button size="compact" variant="secondary" label="New group" trailingIcon="plus" onPress={() => router.push("/groups/new")} />
    </View>
    {pendingInvites.length > 0 && <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Pending invites</Text>
      <FlatList
        horizontal
        data={pendingInvites}
        keyExtractor={(invite) => invite.id}
        showsHorizontalScrollIndicator={false}
        style={styles.carousel}
        contentContainerStyle={styles.carouselContent}
        ItemSeparatorComponent={() => <View style={{ width: spacing.md }} />}
        renderItem={({ item: invite }) => (
          <InviteCard invite={invite} friends={friends} width={INVITE_CARD}
            onDecline={() => setDeclining(invite)}
            onAccept={() => {
              respondToInvite(invite, true);
              setJoinedName(invite.name);
            }} />
        )}
      />
      <Button label="See all pending invites" variant="secondary" size="compact"
        onPress={() => router.push("/groups/invites")} />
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
    <DeclineInvitePanel invite={declining} close={() => setDeclining(undefined)}
      onDecline={(invite) => respondToInvite(invite, false)} />
  </GroupsScreen>;
}

const INVITE_CARD = 280;

const styles = StyleSheet.create({
  logo: { alignItems: "center" },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
  pageTitle: { ...font.h1, flex: 1, color: colors.text },
  section: { marginTop: spacing.md, gap: spacing.md },
  sectionTitle: { ...font.h2, color: colors.text },
  // Bleed the row to the screen edges; pad it back in so shadows aren't clipped.
  carousel: { marginHorizontal: -spacing.xl, marginTop: -shadowSpace.top, marginBottom: -(shadowSpace.bottom - spacing.xs) },
  carouselContent: { paddingHorizontal: spacing.xl, paddingTop: shadowSpace.top, paddingBottom: shadowSpace.bottom },
});
