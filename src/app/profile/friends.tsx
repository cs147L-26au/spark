import { useMemo, useState } from "react";
import { Image, View, Text, ScrollView, StyleSheet, TextInput, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "../../components/ScreenHeader";
import { ListCard, ListRow } from "../../components/ListRow";
import { BottomSheet } from "../../components/BottomSheet";
import { Button } from "../../components/Button";
import { useApp } from "../../state/AppStore";
import { colors, font, radius, spacing } from "../../theme";
import { ScreenBackground } from "../../components/ScreenBackground";
import { Icon } from "../../components/Icon";
import type { Friend } from "../../data/friends";
import { loadContacts } from "../../services/contacts";

const matches = (f: Friend, q: string) =>
  f.name.toLowerCase().includes(q) || (f.username ?? "").toLowerCase().includes(q);

function Avatar({ friend }: { friend: Friend }) {
  return friend.photoUri
    ? <Image source={{ uri: friend.photoUri }} style={[styles.avatar, { backgroundColor: friend.color }]} />
    : <View style={[styles.avatar, { backgroundColor: friend.color }]}>
        <Text style={styles.initials}>{friend.name.trim()[0]?.toUpperCase() ?? "?"}</Text>
      </View>;
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <View style={styles.searchBox}>
      <Icon name="search" size={20} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={styles.searchInput}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={placeholder}
      />
      {value ? (
        <Pressable hitSlop={12} onPress={() => onChange("")} accessibilityRole="button" accessibilityLabel="Clear search">
          <Icon name="close" size={18} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export default function FriendsScreen() {
  const { friends, addFriends } = useApp();
  const router = useRouter();
  const [query, setQuery] = useState("");

  // Add-from-contacts sheet.
  const [sheetOpen, setSheetOpen] = useState(false);
  const [contacts, setContacts] = useState<Friend[]>([]);
  const [contactsStatus, setContactsStatus] = useState<"loading" | "ok" | "denied" | "unavailable">("loading");
  const [contactQuery, setContactQuery] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);

  const q = query.trim().toLowerCase();
  const shown = useMemo(() => (q ? friends.filter((f) => matches(f, q)) : friends), [friends, q]);

  const cq = contactQuery.trim().toLowerCase();
  const newContacts = contacts.filter((c) => !friends.some((f) => f.id === c.id));
  const shownContacts = cq ? newContacts.filter((c) => matches(c, cq)) : newContacts;

  const openContacts = async () => {
    setSheetOpen(true);
    setChosen([]);
    setContactQuery("");
    setContactsStatus("loading");
    const result = await loadContacts();
    if (result.status === "ok") setContacts(result.people);
    setContactsStatus(result.status);
  };

  const closeSheet = () => setSheetOpen(false);
  const toggle = (id: string) =>
    setChosen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <ScreenHeader title="My Friends" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <SearchBox value={query} onChange={setQuery} placeholder="Who are you looking for?" />
        <Button label="Add from contacts" variant="secondary" size="compact" trailingIcon="plus" onPress={openContacts} />

        {shown.length > 0 ? (
          shown.map((f) => (
            <ListCard key={f.id} style={styles.friendCard}>
              <ListRow
                first
                leading={<Avatar friend={f} />}
                label={f.name}
                onPress={() => router.push({ pathname: "/profile/friend/[id]", params: { id: f.id } })}
              />
            </ListCard>
          ))
        ) : (
          <Text style={styles.empty}>
            {q ? "No friends match that search." : "No friends yet. Add some from your contacts."}
          </Text>
        )}
      </ScrollView>

      <BottomSheet
        visible={sheetOpen}
        title="Add from contacts"
        onClose={closeSheet}
        footer={contactsStatus === "ok" && newContacts.length > 0 ? <>
          <Button label="Cancel" variant="secondary" style={styles.footerButton} onPress={closeSheet} />
          <Button
            label={chosen.length ? `Add ${chosen.length} ${chosen.length === 1 ? "friend" : "friends"}` : "Add friends"}
            disabled={chosen.length === 0}
            style={styles.footerButton}
            onPress={() => {
              addFriends(contacts.filter((c) => chosen.includes(c.id)));
              closeSheet();
            }}
          />
        </> : undefined}
      >
        {contactsStatus === "loading" && <Text style={styles.empty}>Loading your contacts…</Text>}
        {contactsStatus === "denied" && (
          <Text style={styles.empty}>Spark can't see your contacts. Turn on access in Settings to add friends.</Text>
        )}
        {contactsStatus === "unavailable" && (
          <Text style={styles.empty}>Contacts aren't available in this version of the app.</Text>
        )}
        {contactsStatus === "ok" && (newContacts.length === 0 ? (
          <Text style={styles.empty}>Everyone in your contacts is already a friend.</Text>
        ) : <>
          <SearchBox value={contactQuery} onChange={setContactQuery} placeholder="Who do you want to add?" />
          {shownContacts.length === 0 && <Text style={styles.empty}>No contacts match that search.</Text>}
          <ListCard style={styles.friendCard}>
            {shownContacts.map((c, i) => {
              const on = chosen.includes(c.id);
              return (
                <ListRow
                  key={c.id}
                  first={i === 0}
                  leading={<Avatar friend={c} />}
                  label={c.name}
                  onPress={() => toggle(c.id)}
                  right={<Icon name={on ? "check" : "plus"} size={20} color={on ? colors.primary : colors.textMuted} />}
                />
              );
            })}
          </ListCard>
        </>)}
      </BottomSheet>
    </SafeAreaView>
  );
}

const AVATAR = 32;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, gap: spacing.md },
  friendCard: { backgroundColor: colors.card },
  avatar: { width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  initials: { ...font.small, fontWeight: "600", color: colors.text },
  empty: { ...font.caption, textAlign: "center" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.text },
  footerButton: { flex: 1 },
});
