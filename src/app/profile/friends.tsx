import { MyFriends } from "../../components/MyFriends";
import { GroupsScreen } from "../(tabs)/groups/_layout";

export default function FriendsScreen() {
  return <GroupsScreen back="My Profile"><MyFriends /></GroupsScreen>;
}
