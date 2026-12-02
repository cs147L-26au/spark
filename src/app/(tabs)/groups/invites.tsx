import { useState } from "react";
import { Text } from "react-native";
import { Toast } from "../../../components/Toast";
import { useApp } from "../../../state/AppStore";
import { DeclineInvitePanel, groupFont, GroupsScreen, GroupsTitle, InviteCard, useGroups, type PendingInvite } from "./_layout";

/** "See all pending invites": every pending group invite as a vertical list. */
export default function PendingInvites() {
  const { friends } = useApp();
  const { pendingInvites, respondToInvite } = useGroups();
  const [joinedName, setJoinedName] = useState<string>();
  const [declining, setDeclining] = useState<PendingInvite>();

  return <GroupsScreen back="My Groups" overlay={
    <Toast message={`Successfully joined ${joinedName ?? "the group"}!`} visible={!!joinedName}
      onHide={() => setJoinedName(undefined)} />
  }>
    <GroupsTitle>Pending invites</GroupsTitle>
    {pendingInvites.length === 0 && <Text style={groupFont.muted}>You're all caught up. No pending invites.</Text>}
    {pendingInvites.map((invite) => (
      <InviteCard key={invite.id} invite={invite} friends={friends}
        onDecline={() => setDeclining(invite)}
        onAccept={() => {
          respondToInvite(invite, true);
          setJoinedName(invite.name);
        }} />
    ))}
    <DeclineInvitePanel invite={declining} close={() => setDeclining(undefined)}
      onDecline={(invite) => respondToInvite(invite, false)} />
  </GroupsScreen>;
}
