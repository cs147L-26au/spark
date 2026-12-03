import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { groupFont, GroupsTitle, InviteeTag, ui } from "../app/(tabs)/groups/_layout";
import { FRIEND_DIRECTORY } from "../data/friends";
import { useApp } from "../state/AppStore";
import { spacing } from "../theme";
import { Bounceable } from "./Bounceable";
import { Button } from "./Button";
import { TextField } from "./TextField";

export function MyFriends() {
  const router = useRouter();
  const { friends, incomingFriendRequests, sentFriendRequests, sendFriendRequest, acceptFriendRequest, rejectFriendRequest } = useApp();
  const [query, setQuery] = useState("");
  const name = query.trim().toLowerCase();
  const results = name ? FRIEND_DIRECTORY.filter((person) => person.name.toLowerCase().includes(name)) : [];
  const friendIds = new Set(friends.map(({ id }) => id));
  const incomingIds = new Set(incomingFriendRequests.map(({ id }) => id));
  const sentIds = new Set(sentFriendRequests.map(({ id }) => id));

  return <>
    <GroupsTitle>My Friends</GroupsTitle>
    <View style={styles.sectionSpacing}>
      <TextField accessibilityLabel="Search for a friend by name" placeholder="Search by name" value={query} onChangeText={setQuery} autoCorrect={false} />
    </View>
    {name.length > 0 && <View style={ui.card}>
      {results.length === 0 && <Text style={groupFont.muted}>No people found.</Text>}
      {results.map((person) => <View key={person.id} style={ui.row}>
        <View style={ui.flex}><InviteeTag friend={person} /></View>
        {friendIds.has(person.id) ? <Text style={groupFont.muted}>Friends</Text>
          : incomingIds.has(person.id) ? <Button size="compact" label="Accept" onPress={() => acceptFriendRequest(person.id)} />
          : sentIds.has(person.id) ? <Text style={groupFont.muted}>Request sent</Text>
          : <Button size="compact" label="Request" onPress={() => sendFriendRequest(person.id)} />}
      </View>)}
    </View>}
    {incomingFriendRequests.length > 0 && <>
      <Text accessibilityRole="header" style={groupFont.section}>Received requests</Text>
      <View style={[ui.card, styles.sectionSpacing]}>
        {incomingFriendRequests.map((person) => <View key={person.id} style={[ui.row, ui.wrap]}>
          <View style={ui.flex}><InviteeTag friend={person} /></View>
          <View style={ui.row}>
            <Button size="compact" label="Accept" onPress={() => acceptFriendRequest(person.id)} />
            <Button size="compact" variant="secondary" label="Reject" onPress={() => rejectFriendRequest(person.id)} />
          </View>
        </View>)}
      </View>
    </>}
    {sentFriendRequests.length > 0 && <View style={ui.card}>
      <Text accessibilityRole="header" style={groupFont.section}>Sent requests</Text>
      {sentFriendRequests.map((person) => <View key={person.id} style={ui.row}>
        <View style={ui.flex}><InviteeTag friend={person} /></View>
        <Text style={groupFont.muted}>Pending</Text>
      </View>)}
    </View>}
    <Text accessibilityRole="header" style={groupFont.section}>Friends</Text>
    {friends.map((friend) => <Bounceable key={friend.id} style={ui.card} accessibilityLabel={friend.name}
      onPress={() => router.push({ pathname: "/profile/friend/[id]", params: { id: friend.id } })}>
      <InviteeTag friend={friend} />
    </Bounceable>)}
  </>;
}

const styles = StyleSheet.create({
  sectionSpacing: { marginBottom: spacing.sm },
});
