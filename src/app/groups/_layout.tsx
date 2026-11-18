import { Stack, useRouter, type Href } from "expo-router";
import { useState, type ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/Button";
import { Logo } from "../../components/Logo";
import { TextField } from "../../components/TextField";
import type { Space } from "../../data/spaces";
import { useApp } from "../../state/AppStore";
import { colors, font, radius, spacing } from "../../theme";

export default function GroupsLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}

export function GroupsHeader({ back, home = false, onBack }: { back?: string; home?: boolean; onBack?: () => void }) {
  const router = useRouter();
  return <View style={ui.header}>
    {back ? (
      <Pressable accessibilityRole="button" onPress={onBack ?? (() => router.canGoBack() ? router.back() : router.replace("/groups"))} style={ui.row}>
        <Text style={font.h2}>‹</Text><Text style={font.label}>{back}</Text>
      </Pressable>
    ) : <>
      <Icon label="My Profile" glyph="◎" onPress={() => router.push({ pathname: "/groups/[section]", params: { section: "profile" } })} />
      <Logo width={96} />
    </>}
    <GroupsMenu activeGroups={home} />
  </View>;
}

export function GroupsMenu({ activeGroups = false }: { activeGroups?: boolean }) {
  const router = useRouter();
  const { spaces, checkedIn } = useApp();
  const [open, setOpen] = useState(false);
  const checkInId = checkedIn[0] ?? spaces[0]?.id;
  const checkIn: Href = checkInId ? { pathname: "/space/[id]", params: { id: checkInId } } : "/(tabs)/discover";
  const sections: { label: string; items: [string, string, Href][] }[] = [
    { label: "Main", items: [
      ["▣", "My Groups", "/groups"], ["♙", "My Profile", { pathname: "/groups/[section]", params: { section: "profile" } }],
      ["♧", "My Friends", { pathname: "/groups/[section]", params: { section: "friends" } }], ["⌖", "Check In", checkIn],
    ] },
    { label: "Explore", items: [["♡", "My Favorites", "/(tabs)/favorites"], ["✧", "Discover", "/(tabs)/discover"]] },
    { label: "Settings", items: [
      ["♧", "Notifications", { pathname: "/groups/[section]", params: { section: "notifications" } }],
      ["⚙", "Settings", { pathname: "/groups/[section]", params: { section: "settings" } }],
    ] },
    { label: "Support", items: [["ⓘ", "Help & Feedback", { pathname: "/groups/[section]", params: { section: "help" } }]] },
  ];
  return <>
    <Icon label="Open menu" glyph="☰" onPress={() => setOpen(true)} />
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={[ui.overlay, ui.drawerOverlay]}>
        <Pressable accessibilityLabel="Dismiss menu" onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={["top", "bottom", "left"]} style={ui.drawer}>
          <View style={ui.close}><Icon label="Close menu" glyph="×" onPress={() => setOpen(false)} /></View>
          <ScrollView>
            {sections.map(({ label, items }, index) => <View key={label} style={[ui.section, index >= 2 && ui.divider]}>
              <Text style={font.small}>{label.toUpperCase()}</Text>
              {items.map(([glyph, name, href]) => {
                const active = activeGroups && name === "My Groups";
                return <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: active }}
                  onPress={() => { setOpen(false); if (!active) router.navigate(href); }}
                  style={[ui.navItem, active && ui.selected]}>
                  <Text style={[font.body, active && ui.onPrimary]}>{glyph}</Text>
                  <Text style={[font.body, active && ui.onPrimary]}>{name}</Text>
                </Pressable>;
              })}
            </View>)}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  </>;
}

export function GroupsScreen({ back, home, onBack, footer, children }: {
  back?: string; home?: boolean; onBack?: () => void; footer?: ReactNode; children: ReactNode;
}) {
  return <SafeAreaView edges={["top", "bottom", "left", "right"]} style={ui.screen}>
    <GroupsHeader back={back} home={home} onBack={onBack} />
    <KeyboardAvoidingView style={ui.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>{children}</ScrollView>
      {footer && <View style={ui.footer}>{footer}</View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

export function Icon({ label, glyph, onPress, disabled }: { label: string; glyph: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
    hitSlop={spacing.md} onPress={onPress} disabled={disabled}>
    <Text style={[font.h2, disabled && ui.muted]}>{glyph}</Text>
  </Pressable>;
}

export function Pill({ label, onPress, selected = false, disabled = false }: {
  label: string; onPress: () => void; selected?: boolean; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled}
    hitSlop={spacing.xs} onPress={onPress} style={[ui.pill, selected && ui.selected, disabled && ui.disabled]}>
    <Text style={[font.label, selected && ui.onPrimary]}>{label}</Text>
  </Pressable>;
}

export function Panel({ children, close }: { children: ReactNode; close: () => void }) {
  return <Modal visible transparent animationType="fade" onRequestClose={close}>
    <KeyboardAvoidingView style={ui.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Pressable accessibilityLabel="Dismiss dialog" onPress={close} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={ui.panel}>
        <View style={ui.close}><Icon label="Close dialog" glyph="×" onPress={close} /></View>
        {children}
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

export function TextDialog({ placeholder, initial = "", save, close }: {
  placeholder: string; initial?: string; save: (value: string) => void; close: () => void;
}) {
  const [value, setValue] = useState(initial);
  return <Panel close={close}>
    <TextField label={placeholder} value={value} onChangeText={setValue} placeholder={placeholder} autoFocus maxLength={60} />
    <View style={ui.row}><Pill label="Done" selected disabled={!value.trim()} onPress={() => { save(value.trim()); close(); }} /></View>
  </Panel>;
}

export function FriendRow({ id, added, onPress, recommended, addedLabel = "Invited!" }: {
  id: string; added: boolean; onPress: () => void; recommended?: boolean; addedLabel?: string;
}) {
  const friend = useApp().friends.find((entry) => entry.id === id);
  if (!friend) return null;
  return <View style={ui.row}>
    <View style={[ui.avatar, { backgroundColor: friend.color }]} />
    <View style={ui.flex}><Text style={font.body}>{friend.name}</Text>{recommended && <Text style={font.caption}>Recommended</Text>}</View>
    <Pill label={added ? addedLabel : "+ Invite"} selected={added} onPress={onPress} />
  </View>;
}

export function InviteDialog({ selected, invite, close, addedLabel }: {
  selected: string[]; invite: (id: string) => void; close: () => void; addedLabel?: string;
}) {
  const [query, setQuery] = useState("");
  const matches = useApp().friends.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return <Panel close={close}>
    <TextField label="Invite a friend" placeholder="Invite a friend" value={query} onChangeText={setQuery} autoCorrect={false} />
    <ScrollView keyboardShouldPersistTaps="handled" style={ui.inviteList} contentContainerStyle={ui.inviteContent}>
      {matches.map(({ id }) => <FriendRow key={id} id={id} added={selected.includes(id)} onPress={() => invite(id)} addedLabel={addedLabel} />)}
      {!matches.length && <Text style={font.caption}>No friends found.</Text>}
    </ScrollView>
    <View style={ui.row}><Pill label="Done" selected onPress={close} /></View>
  </Panel>;
}

export function Pager({ page, count, onChange }: { page: number; count: number; onChange: (page: number) => void }) {
  return <View style={ui.pager}>
    <Icon label="Previous page" glyph="‹" disabled={page === 0} onPress={() => onChange(page - 1)} />
    <Text style={font.label}>{page + 1} of {count}</Text>
    <Icon label="Next page" glyph="›" disabled={page >= count - 1} onPress={() => onChange(page + 1)} />
  </View>;
}

export function PrimaryAction({ label, onPress }: { label: string; onPress: () => void }) {
  return <Button label={label} onPress={onPress} style={ui.action} />;
}

export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function CalendarGrid({ selected, choose }: { selected: string; choose: (date: string) => void }) {
  const date = dateFromKey(selected);
  const [offset, setOffset] = useState(0);
  const month = new Date(date.getFullYear(), date.getMonth() + offset, 1);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const start = month.getDay();
  const length = new Date(year, monthIndex + 1, 0).getDate();
  const rows = Math.ceil((start + length) / 7);

  return <View style={ui.card}>
    <View style={ui.row}>
      <Text style={[font.title, ui.flex]}>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</Text>
      <Icon label="Previous month" glyph="‹" onPress={() => setOffset(offset - 1)} />
      <Icon label="Next month" glyph="›" onPress={() => setOffset(offset + 1)} />
    </View>
    <View style={ui.calendarRow}>
      {["S", "M", "T", "W", "T", "F", "S"].map((letter, index) => (
        <Text key={index} style={[font.small, ui.calendarCell]}>{letter}</Text>
      ))}
    </View>
    {Array.from({ length: rows }, (_, row) => <View key={row} style={ui.calendarRow}>
      {Array.from({ length: 7 }, (_, col) => {
        const day = row * 7 + col - start + 1;
        if (day < 1 || day > length) return <View key={col} style={ui.calendarCell} />;
        const key = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const active = selected === key;
        return <Pressable key={col} accessibilityRole="button" accessibilityState={{ selected: active }}
          accessibilityLabel={dateFromKey(key).toLocaleDateString("en-US", { dateStyle: "full" })}
          style={ui.calendarCell} onPress={() => { choose(key); setOffset(0); }}>
          <View style={[ui.day, active && ui.selected]}><Text style={[font.caption, active && ui.onPrimary]}>{day}</Text></View>
        </Pressable>;
      })}
    </View>)}
  </View>;
}

export function PlaceTile({ space, selected, favorite, detail, onPress }: {
  space: Space; selected?: boolean; favorite?: boolean; detail?: boolean; onPress?: () => void;
}) {
  const style = [ui.card, ui.place, selected && ui.placeSelected];
  const content = <>
    <View style={ui.placeThumbnail}><Text style={font.h2}>▧</Text></View>
    <View style={ui.placeInfo}>
      <Text style={font.title}>{space.name}{favorite && <Text style={ui.favorite}> ♥</Text>}</Text>
      <Text style={font.caption}>{detail ? (space.description || space.distance) : space.distance}</Text>
      {space.tags.some(({ label }) => /wheelchair accessible/i.test(label)) && <Text accessibilityLabel="Wheelchair accessible" style={ui.favorite}>♿</Text>}
    </View>
  </>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityState={{ selected }} style={style} onPress={onPress}>{content}</Pressable>
    : <View style={style}>{content}</View>;
}

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.xl, minHeight: 48, backgroundColor: colors.bg },
  content: { gap: spacing.md, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, paddingTop: spacing.md },
  footer: { paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, backgroundColor: colors.bg },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  wrap: { flexWrap: "wrap" },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.card },
  pill: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, alignItems: "center" },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  onPrimary: { color: colors.textOnPrimary },
  muted: { color: colors.textMuted },
  disabled: { opacity: 0.55 },
  overlay: { flex: 1, justifyContent: "center", backgroundColor: colors.border },
  drawerOverlay: { justifyContent: "flex-start" },
  drawer: { width: "84%", flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.lg },
  close: { alignItems: "flex-end", padding: spacing.xs },
  section: { gap: spacing.xs, paddingVertical: spacing.md },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  navItem: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md, borderRadius: radius.pill },
  panel: { marginHorizontal: spacing.xl, maxHeight: "85%", backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, gap: spacing.md },
  avatar: { width: spacing.xxl, height: spacing.xxl, borderRadius: radius.pill },
  inviteList: { flexGrow: 0 },
  inviteContent: { gap: spacing.lg, paddingVertical: spacing.xs },
  pager: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xl, paddingVertical: spacing.sm },
  action: { borderRadius: radius.pill },
  calendarRow: { flexDirection: "row", alignItems: "center" },
  calendarCell: { flex: 1, alignItems: "center", textAlign: "center" },
  day: { minWidth: spacing.xxl, minHeight: spacing.xxl, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  place: { flexDirection: "row", alignItems: "stretch", overflow: "hidden", gap: 0, padding: 0 },
  placeSelected: { backgroundColor: colors.primaryTintBorder, borderColor: colors.primary },
  placeThumbnail: { width: "30%", minHeight: 96, backgroundColor: colors.primaryTintBorder, alignItems: "center", justifyContent: "center" },
  placeInfo: { flex: 1, justifyContent: "center", padding: spacing.md, gap: spacing.xs },
  favorite: { color: colors.primary },
});
