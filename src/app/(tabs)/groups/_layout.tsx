import { Stack, useRouter, type Href } from "expo-router";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../../components/Button";
import { Icon as AppIcon, type IconName } from "../../../components/Icon";
import { Logo, SparkMark } from "../../../components/Logo";
import { SELF, type Friend } from "../../../data/friends";
import { GROUP_INVITES, GROUP_INVITE_RESPONSES, type Group, type PlanDetails } from "../../../data/plans";
import type { Space } from "../../../data/spaces";
import { useApp } from "../../../state/AppStore";
import { colors, font, radius, spacing } from "../../../theme";

const bodySize = 16;
const captionSize = 14;
export const groupFont = {
  title: { ...font.h1, fontSize: spacing.xxl },
  section: { ...font.h2, fontSize: spacing.xl },
  subtitle: font.h2,
  body: { ...font.body, fontSize: bodySize },
  muted: { ...font.caption, fontSize: captionSize },
  faint: { ...font.small, fontSize: captionSize },
  captionLabel: { ...font.label, fontSize: captionSize },
  label: { ...font.label, fontSize: bodySize },
};

export function GroupTag({ label }: { label: string }) {
  return <Text style={ui.groupTag}>{label}</Text>;
}

type GroupsContextValue = {
  groupInvites: Record<string, Group | "declined" | undefined>;
  setGroupInvites: React.Dispatch<React.SetStateAction<GroupsContextValue["groupInvites"]>>;
  sentGroupInvites: typeof GROUP_INVITE_RESPONSES;
  sendGroupInvite: (id: string, friendId: string) => void;
  edits: Record<string, Partial<PlanDetails>>;
  save: (id: string, details: Partial<PlanDetails>) => void;
  planActions: Record<string, "accepted" | "removed" | undefined>;
  setPlanAction: (id: string, action: "accepted" | "removed") => void;
  images: Record<string, string | undefined>;
  setImage: (id: string, uri?: string) => void;
};

const GroupsContext = createContext<GroupsContextValue | null>(null);

export default function GroupsLayout() {
  const [groupInvites, setGroupInvites] = useState<GroupsContextValue["groupInvites"]>({});
  const [sentGroupInvites, setSentGroupInvites] = useState(GROUP_INVITE_RESPONSES);
  const [edits, setEdits] = useState<Record<string, Partial<PlanDetails>>>({});
  const [images, setImages] = useState<Record<string, string | undefined>>({});
  const [planActions, setPlanActions] = useState<GroupsContextValue["planActions"]>({});
  return <GroupsContext.Provider value={{
    edits, images, planActions, groupInvites, setGroupInvites, sentGroupInvites,
    sendGroupInvite: (id, friendId) => setSentGroupInvites((current) => current[id]?.[friendId] ? current : {
      ...current, [id]: { ...current[id], [friendId]: "invited" },
    }),
    setPlanAction: (id, action) => setPlanActions((current) => current[id] === "removed" ? current : { ...current, [id]: action }),
    save: (id, details) => setEdits((current) => ({ ...current, [id]: { ...current[id], ...details } })),
    setImage: (id, uri) => setImages((current) => ({ ...current, [id]: uri })),
  }}>
    <Stack screenOptions={{ headerShown: false }} />
  </GroupsContext.Provider>;
}

export function useGroups() {
  const app = useApp();
  const context = useContext(GroupsContext);
  if (!context) throw new Error("useGroups requires GroupsLayout");
  const { groupInvites, setGroupInvites } = context;
  const joined = Object.values(groupInvites).filter((group): group is Group => !!group && group !== "declined");

  function updateJoined(id: string, update: (group: Group) => Group) {
    setGroupInvites((current) => {
      const group = current[id];
      return group && group !== "declined" ? { ...current, [id]: update(group) } : current;
    });
  }

  return {
    groups: [...joined, ...app.groups],
    pendingInvites: GROUP_INVITES.filter((invite) => !groupInvites[invite.id]),
    respondToInvite: (invite: (typeof GROUP_INVITES)[number], accept: boolean) => {
      setGroupInvites((current) => current[invite.id] ? current : {
        ...current,
        [invite.id]: accept ? { id: invite.id, calendarId: invite.id, name: invite.name, memberIds: [SELF, ...invite.memberIds] } : "declined",
      });
    },
    renameGroup: (id: string, name: string) => {
      if (groupInvites[id]) updateJoined(id, (group) => ({ ...group, name }));
      else app.renameGroup(id, name);
    },
    sentGroupInvites: context.sentGroupInvites,
    inviteToGroup: context.sendGroupInvite,
  };
}

export function useGroupImages() {
  const context = useContext(GroupsContext);
  if (!context) throw new Error("useGroupImages requires GroupsLayout");
  return { images: context.images, setImage: context.setImage };
}

export function GroupImage({ uri }: { uri?: string }) {
  const [failedUri, setFailedUri] = useState<string>();
  return <View style={ui.groupImage}>
    {uri && uri !== failedUri
      ? <Image source={{ uri }} style={ui.avatarImage} onError={() => setFailedUri(uri)} />
      : <SparkMark size={spacing.xxl + spacing.lg} />}
  </View>;
}

export function useGroupPlans() {
  const { plans } = useApp();
  const context = useContext(GroupsContext);
  if (!context) throw new Error("useGroupPlans requires GroupsLayout");
  return {
    plans: plans.filter((plan) => context.planActions[plan.id] !== "removed").map((plan) => ({
      ...plan, ...context.edits[plan.id], invitePending: plan.invitePending && context.planActions[plan.id] !== "accepted",
    })),
    updatePlanDetails: context.save,
    acceptPlanInvite: (id: string) => context.setPlanAction(id, "accepted"),
    removePlan: (id: string) => context.setPlanAction(id, "removed"),
  };
}

function MemberAvatar({ name, color, photoUri }: { name: string; color: string; photoUri?: string | null }) {
  const [failedUri, setFailedUri] = useState<string>();
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return <View accessible accessibilityLabel={name} style={[ui.avatar, { backgroundColor: color }]}>
    {photoUri && photoUri !== failedUri
      ? <Image source={{ uri: photoUri }} style={ui.avatarImage} onError={() => setFailedUri(photoUri)} />
      : <Text style={ui.initials}>{initials}</Text>}
  </View>;
}

export function PersonName({ name }: { name: string }) {
  return <Text style={ui.personName}>{name}</Text>;
}

export function InviteeTag({ friend, recommended = false }: { friend: Friend; recommended?: boolean }) {
  return <View style={ui.row}>
    <MemberAvatar name={friend.name} color={friend.color} photoUri={friend.photoUri} />
    <View style={ui.inviteeNameBlock}>
      <PersonName name={friend.name} />
      {recommended && <Text style={groupFont.muted}>Recommended</Text>}
    </View>
  </View>;
}

export function GroupMembers({ memberIds, friends }: { memberIds: string[]; friends: Friend[] }) {
  const { onboarding } = useApp();
  return <View style={ui.groupMembers}>
    {memberIds.map((id) => {
      const friend = friends.find((entry) => entry.id === id);
      return <View key={id} style={ui.memberPortrait}>
        <MemberAvatar name={id === SELF ? onboarding.name || "You" : friend?.name ?? "Group member"}
          color={id === SELF ? colors.spark : friend?.color ?? colors.sky}
          photoUri={id === SELF ? onboarding.photoUri : friend?.photoUri} />
      </View>;
    })}
  </View>;
}

export function GroupsHeader({ back, home = false, onBack }: { back?: string; home?: boolean; onBack?: () => void }) {
  const router = useRouter();
  return <View style={ui.header}>
    {home && <Pressable accessibilityRole="button" accessibilityLabel="My Profile" hitSlop={spacing.sm}
      onPress={() => router.navigate("/(tabs)/profile")} style={ui.headerIcon}>
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={1.6}>
        <Circle cx={12} cy={12} r={9} /><Circle cx={12} cy={10} r={2.5} /><Path d="M7 18c.5-4 9.5-4 10 0" />
      </Svg>
    </Pressable>}
    {back ? (
      <Pressable accessibilityRole="button" onPress={onBack ?? (() => router.canGoBack() ? router.back() : router.replace("/groups"))} style={ui.row}>
        <AppIcon name="chevron-left" /><Text style={groupFont.label}>{back}</Text>
      </Pressable>
    ) : <Logo width={96} />}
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
    <Icon label="Open menu" glyph="menu" onPress={() => setOpen(true)} />
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={[ui.overlay, ui.drawerOverlay]}>
        <Pressable accessibilityLabel="Dismiss menu" onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={["top", "bottom", "left"]} style={ui.drawer}>
          <View style={ui.close}><Icon label="Close menu" glyph="close" onPress={() => setOpen(false)} /></View>
          <ScrollView>
            {sections.map(({ label, items }, index) => <View key={label} style={[ui.section, index >= 2 && ui.divider]}>
              <Text style={groupFont.faint}>{label.toUpperCase()}</Text>
              {items.map(([glyph, name, href]) => {
                const active = activeGroups && name === "My Groups";
                return <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: active }}
                  onPress={() => { setOpen(false); if (!active) router.navigate(href); }}
                  style={[ui.navItem, active && ui.primaryFill]}>
                  <Text style={[groupFont.body, active && ui.onPrimary]}>{glyph}</Text>
                  <Text style={[groupFont.body, active && ui.onPrimary]}>{name}</Text>
                </Pressable>;
              })}
            </View>)}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  </>;
}

export function GroupsTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <View style={ui.row}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SparkMark size={spacing.xxl} />
    </View>
    <Text accessibilityRole="header" style={[groupFont.title, ui.flex, ui.groupTitle]}>{children}</Text>
    {action}
  </View>;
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

export function Icon({ label, glyph, onPress, disabled }: { label: string; glyph: IconName; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
    hitSlop={spacing.md} onPress={onPress} disabled={disabled}>
    <AppIcon name={glyph} color={disabled ? colors.textMuted : undefined} />
  </Pressable>;
}

export function EditButton({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    hitSlop={spacing.sm} style={[ui.editButton, ui.darkPill]}>
    <Svg width={14} height={14} viewBox="0 0 24 24">
      <Path d="M4 16.5 15.5 5l3.5 3.5L7.5 20H4zM17 3.5 19 1.5 22.5 5 20.5 7z" fill={colors.textOnPrimary} />
    </Svg>
  </Pressable>;
}

export function Pill({ label, accessibilityLabel, onPress, selected = false, disabled = false, dark = false, invite = false }: {
  label: string; accessibilityLabel?: string; onPress: () => void; selected?: boolean; disabled?: boolean; dark?: boolean; invite?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ selected, disabled }} disabled={disabled}
    hitSlop={spacing.xs} onPress={onPress} style={({ pressed }) => [ui.pill,
      (dark || invite) && ui.darkPill, invite && pressed && ui.invertedInvite, selected && (invite ? ui.addedInvite : ui.selected), disabled && ui.disabled]}>
    {({ pressed }) => <Text style={[groupFont.label, (dark || invite) && ui.onPrimary,
      (selected || (invite && pressed)) && ui.darkText, invite && selected && ui.inviteGreenText]}>{label}</Text>}
  </Pressable>;
}

export function PlanInviteActions({ accept, decline }: { accept: () => void; decline: () => void }) {
  return <View style={[ui.row, ui.inviteFooter, ui.planInviteFooter]}>
    <Pill label="Accept Invite" invite onPress={accept} />
    <Pill label="Decline Invite" invite onPress={decline} />
  </View>;
}

export function Panel({ children, close, field, saveAndClose, hideCloseButton = false }: {
  children?: ReactNode; close: () => void; field?: ReactNode; saveAndClose?: () => void; hideCloseButton?: boolean;
}) {
  return <Modal visible transparent animationType="fade" onRequestClose={close}>
    <KeyboardAvoidingView style={ui.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Pressable accessibilityLabel="Dismiss dialog" onPress={close} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={ui.panel}>
        {(field || !hideCloseButton) && <View style={field ? ui.row : ui.close}>
          {field && <View style={ui.flex}>{field}</View>}
          {!hideCloseButton && <Icon label={saveAndClose ? "Save and close" : "Close dialog"} glyph="close" onPress={saveAndClose ?? close} />}
        </View>}
        {children}
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

export function TextDialog({ placeholder, initial = "", save, close }: {
  placeholder: string; initial?: string; save: (value: string) => void; close: () => void;
}) {
  const [value, setValue] = useState(initial);
  function saveAndClose() {
    const trimmed = value.trim();
    if (trimmed && trimmed !== initial) save(trimmed);
    close();
  }

  return <Panel close={close} saveAndClose={saveAndClose} field={
    <TextInput accessibilityLabel={placeholder} value={value} onChangeText={setValue} placeholder={placeholder}
      placeholderTextColor={colors.textMuted} autoFocus maxLength={60} onSubmitEditing={saveAndClose}
      style={[ui.inviteField, groupFont.body]} />
  } />;
}

export function InviteStatus({ label }: { label: string }) {
  return <View style={[ui.pill, ui.statusBadge]}>
    <Text style={[groupFont.captionLabel, ui.inviteGreenText, ui.statusBadgeText]}>{label}</Text>
  </View>;
}

export function FriendRow({ id, added, onPress, recommended, addedLabel = "Invited!", status }: {
  id: string; added: boolean; onPress: () => void; recommended?: boolean; addedLabel?: string; status?: string;
}) {
  const friend = useApp().friends.find((entry) => entry.id === id);
  if (!friend) return null;
  return <View style={ui.row}>
    <View style={ui.flex}>
      <InviteeTag friend={friend} recommended={recommended} />
    </View>
    {status ? <InviteStatus label={status} />
      : <Pill label={added ? addedLabel : "+ Invite"} invite selected={added} onPress={onPress} />}
  </View>;
}

export function InviteDialog({ selected, invite, close, addedLabel, statusFor }: {
  selected: string[]; invite: (id: string) => void; close: () => void; addedLabel?: string; statusFor?: (id: string) => string | undefined;
}) {
  const [query, setQuery] = useState("");
  const matches = useApp().friends.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return <Panel close={close} hideCloseButton field={
    <View style={[ui.inviteField, ui.inviteSearchOutline]}>
      <SearchIcon />
      <TextInput accessibilityLabel="Invite a friend" placeholder="Invite a friend" placeholderTextColor={colors.textMuted}
        value={query} onChangeText={setQuery} autoCorrect={false} style={ui.inviteInput} />
    </View>
  }>
    <ScrollView keyboardShouldPersistTaps="handled" style={ui.inviteList} contentContainerStyle={ui.inviteContent}>
      {matches.map(({ id }) => <FriendRow key={id} id={id} added={selected.includes(id)} onPress={() => invite(id)} addedLabel={addedLabel} status={statusFor?.(id)} />)}
      {!matches.length && <Text style={groupFont.muted}>No friends found.</Text>}
    </ScrollView>
    <View style={ui.row}><Pill label="Done" dark onPress={close} /></View>
  </Panel>;
}

function SearchIcon() {
  return <AppIcon name="search" size={18} color={colors.primaryDark} />;
}

export function InviteFriendButton({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityRole="button" style={[ui.inviteField, ui.inviteSearchOutline]} onPress={onPress}>
    <SearchIcon /><Text style={[groupFont.muted, ui.darkText]}>Invite a friend</Text>
  </Pressable>;
}

export function Pager({ page, count, onChange }: { page: number; count: number; onChange: (page: number) => void }) {
  return <View style={ui.pager}>
    <Icon label="Previous page" glyph="chevron-left" disabled={page === 0} onPress={() => onChange(page - 1)} />
    <Text style={groupFont.captionLabel}>{page + 1} of {count}</Text>
    <Icon label="Next page" glyph="chevron-right" disabled={page >= count - 1} onPress={() => onChange(page + 1)} />
  </View>;
}

export function PrimaryAction({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <Button label={label} onPress={onPress} disabled={disabled} style={ui.action} />;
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

  return <View style={[ui.card, ui.calendar]}>
    <View style={[ui.row, ui.calendarHeader]}>
      <Text style={[groupFont.subtitle, ui.flex]}>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</Text>
      <Icon label="Previous month" glyph="chevron-left" onPress={() => setOffset(offset - 1)} />
      <Icon label="Next month" glyph="chevron-right" onPress={() => setOffset(offset + 1)} />
    </View>
    <View style={[ui.calendarRow, ui.weekdays]}>
      {["S", "M", "T", "W", "T", "F", "S"].map((letter, index) => (
        <Text key={index} style={[groupFont.faint, ui.calendarCell]}>{letter}</Text>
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
          <View style={ui.day}>
            {active && <Svg width="100%" height="100%" viewBox="0 0 32 32" style={StyleSheet.absoluteFill}>
              <Path d="M16 1 Q20 12 31 16 Q20 20 16 31 Q12 20 1 16 Q12 12 16 1Z"
                fill={colors.primaryDark} />
            </Svg>}
            <Text style={[groupFont.muted, active && ui.onPrimary]}>{day}</Text>
          </View>
        </Pressable>;
      })}
    </View>)}
  </View>;
}

export function PlaceTile({ space, selected, favorite, detail, onPress, onEdit }: {
  space: Space; selected?: boolean; favorite?: boolean; detail?: boolean; onPress?: () => void; onEdit?: () => void;
}) {
  const style = [ui.card, ui.place, selected && ui.selected];
  const content = <>
    <View style={ui.placeThumbnail}><AppIcon name="image" /></View>
    <View style={[ui.placeInfo, onEdit ? ui.editableContent : undefined]}>
      <View style={ui.row}>
        <Text style={[groupFont.subtitle, ui.flex]}>{space.name}</Text>
        {favorite && <AppIcon name="heart-pressed" size={16} />}
      </View>
      <Text style={groupFont.muted}>{detail ? (space.description || space.distance) : space.distance}</Text>
      {space.tags.some(({ label }) => /wheelchair accessible/i.test(label)) && <Text accessibilityLabel="Wheelchair accessible" style={ui.favorite}>♿</Text>}
    </View>
    {onEdit && <View style={ui.cornerEdit}><EditButton label="Edit location" onPress={onEdit} /></View>}
  </>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityState={{ selected }} style={style} onPress={onPress}>{content}</Pressable>
    : <View style={style}>{content}</View>;
}

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.xl, minHeight: 48, backgroundColor: colors.bg },
  headerIcon: { width: 24, alignItems: "center" },
  groupTitle: { color: colors.primaryDark },
  blueSurface: { backgroundColor: colors.primaryTint },
  mintSurface: { backgroundColor: colors.successTint },
  inviteSearchOutline: { backgroundColor: colors.bg, borderColor: colors.primaryDark },
  statusBadge: { maxWidth: "50%", backgroundColor: colors.successTint, borderWidth: 0 },
  statusBadgeText: { textAlign: "center" },
  addedInvite: { backgroundColor: colors.successTint, borderColor: "transparent" },
  inviteGreenText: { color: colors.tagGreenText },
  groupTag: { ...groupFont.captionLabel, color: colors.tagBlueText, backgroundColor: colors.tagBlueBg,
    borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, overflow: "hidden" },
  content: { gap: spacing.md, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, paddingTop: spacing.md },
  footer: { paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, backgroundColor: colors.bg },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  editButton: { width: 28, height: 28, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  cornerEdit: { position: "absolute", top: spacing.sm, right: spacing.sm },
  editableContent: { paddingRight: spacing.xxl + spacing.md },
  groupMembers: { flexDirection: "row", flexWrap: "wrap" },
  groupImage: { flex: 1, borderRadius: radius.lg, overflow: "hidden", borderWidth: spacing.xs,
    borderColor: colors.primaryTintBorder, backgroundColor: colors.primaryTintBorder, alignItems: "center", justifyContent: "center" },
  memberPortrait: { borderRadius: radius.pill, borderWidth: 2, borderColor: colors.bg, marginRight: -spacing.xs },
  wrap: { flexWrap: "wrap" },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.card },
  inviteFooter: { justifyContent: "center", padding: spacing.md, backgroundColor: colors.tagYellowBg,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  planInviteCard: { overflow: "hidden" },
  planInviteFooter: { marginHorizontal: -spacing.lg, marginBottom: -spacing.lg },
  pill: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, minHeight: 36, alignItems: "center", justifyContent: "center" },
  darkPill: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  invertedInvite: { backgroundColor: colors.bg },
  darkText: { color: colors.primaryDark },
  selected: { backgroundColor: colors.primaryTintBorder, borderColor: colors.primaryDark },
  primaryFill: { backgroundColor: colors.primary, borderColor: colors.primary },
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
  avatar: { width: spacing.xxl, height: spacing.xxl, borderRadius: radius.pill, overflow: "hidden", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  avatarImage: { width: "100%", height: "100%" },
  initials: { ...groupFont.faint, color: colors.text, fontWeight: "600" },
  inviteeNameBlock: { flexShrink: 1, alignItems: "flex-start", gap: spacing.xs },
  personName: { ...groupFont.faint, color: colors.primaryDark, fontWeight: "700", backgroundColor: colors.primaryTintBorder,
    alignSelf: "flex-start", borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, overflow: "hidden" },
  inviteField: { flexDirection: "row", alignItems: "center", gap: spacing.sm, minHeight: 44, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  inviteInput: { ...groupFont.body, flex: 1, minHeight: 42, paddingVertical: spacing.xs },
  inviteList: { flexGrow: 0 },
  inviteContent: { gap: spacing.lg, paddingVertical: spacing.xs },
  pager: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xl, paddingVertical: spacing.sm },
  action: { borderRadius: radius.pill },
  calendar: { backgroundColor: colors.successTint, overflow: "hidden" },
  calendarHeader: { backgroundColor: colors.bg, marginTop: -spacing.lg, marginHorizontal: -spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  calendarRow: { flexDirection: "row", alignItems: "center" },
  weekdays: { marginTop: spacing.md, marginBottom: spacing.sm },
  calendarCell: { flex: 1, alignItems: "center", textAlign: "center" },
  day: { width: spacing.xxl + spacing.sm, maxWidth: "100%", height: spacing.xxl + spacing.sm, alignItems: "center", justifyContent: "center" },
  place: { flexDirection: "row", alignItems: "stretch", overflow: "hidden", gap: 0, padding: 0 },
  placeThumbnail: { width: "30%", minHeight: 96, backgroundColor: colors.primaryTintBorder, alignItems: "center", justifyContent: "center" },
  placeInfo: { flex: 1, justifyContent: "center", padding: spacing.md, gap: spacing.xs },
  favorite: { color: colors.primary },
});
