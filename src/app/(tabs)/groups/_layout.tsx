import { Button } from "../../../components/Button";
import { Stack, useRouter } from "expo-router";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon as AppIcon, type IconName } from "../../../components/Icon";
import { SELF, type Friend } from "../../../data/friends";
import { DEMO_DATE, GROUPS as SEED_GROUPS, GROUP_INVITES, GROUP_INVITE_RESPONSES, type Group, type PlanDetails } from "../../../data/plans";
import type { Space } from "../../../data/spaces";
import { useApp } from "../../../state/AppStore";
import { PopupActions } from "../../../components/PopupActions";
import { colors, eventColors, font, radius, shadow, spacing } from "../../../theme";
import { ScreenBackground } from "../../../components/ScreenBackground";
import { useTabBarSpace } from "../../../components/tabBarLayout";
import { useTabBarScroll } from "../../../components/TabBarVisibility";

const groupAccents = {
  skyTint: "#ECF8FF",
  tealTint: "#E4F7F4",
  tealInk: "#006B5F",
};

const groupIconPaths = {
  pencil: "m14.5 5.5 4 4M4 20l4.5-1L20 7.5a2.8 2.8 0 0 0-4-4L4.5 15Z",
  wheelchair: "M12 5a1.5 1.5 0 1 0 0 .01M11 8l1 6h5l3 5M11.5 11H16m-6 0a5 5 0 1 0 5.6 6.4",
} as const;

function GroupIcon({ name, size }: { name: keyof typeof groupIconPaths; size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d={groupIconPaths[name]} stroke={colors.text} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

export const groupFont = {
  title: font.h1,
  section: font.h2,
  subtitle: font.title,
  body: font.body,
  muted: font.caption,
  faint: font.small,
  captionLabel: font.label,
  label: font.label,
};

export function GroupTag({ label, emoji, prominent = false }: { label: string; emoji?: string; prominent?: boolean }) {
  return <Text accessibilityLabel={emoji ? label : undefined} style={[ui.groupTag, prominent && ui.classifierTag]}>
    {emoji ? `${emoji} ${label}` : label}
  </Text>;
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

/** Groups state. Mounted around the tab navigator so the tab bar can show the invite dot. */
const SEED_GROUP_IDS = new Set(SEED_GROUPS.map((g) => g.id));

export function GroupsProvider({ children }: { children: ReactNode }) {
  const { userId } = useApp();
  return <GroupDetailsProvider key={userId ?? "demo"} demo={userId === null}>{children}</GroupDetailsProvider>;
}

function GroupDetailsProvider({ children, demo }: { children: ReactNode; demo: boolean }) {
  const [groupInvites, setGroupInvites] = useState<GroupsContextValue["groupInvites"]>({});
  const [sentGroupInvites, setSentGroupInvites] = useState(demo ? GROUP_INVITE_RESPONSES : {});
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
    {children}
  </GroupsContext.Provider>;
}

export default function GroupsLayout() {
  return <Stack screenOptions={{ headerShown: false }}>
    <Stack.Screen name="new" options={{
      presentation: "transparentModal", animation: "none", contentStyle: { backgroundColor: "transparent" },
    }} />
  </Stack>;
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
    // Newest first: groups you just created, then invites you joined, then the seed groups.
    groups: [
      ...app.groups.filter((g) => !SEED_GROUP_IDS.has(g.id)).reverse(),
      ...joined,
      ...app.groups.filter((g) => SEED_GROUP_IDS.has(g.id)),
    ],
    pendingInvites: app.userId ? [] : GROUP_INVITES.filter((invite) => !groupInvites[invite.id]),
    respondToInvite: (invite: (typeof GROUP_INVITES)[number], accept: boolean) => {
      if (app.userId) return;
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

/**
 * Group photo. With no photo it's a gray placeholder: a plus to upload one
 * when `onAdd` is given, otherwise a plain image icon.
 */
export function GroupImage({ uri, onAdd, label, edgeToEdge = false }: {
  uri?: string; onAdd?: () => void; label?: string; edgeToEdge?: boolean;
}) {
  const [failedUri, setFailedUri] = useState<string>();
  if (uri && uri !== failedUri) {
    return <View style={[ui.groupImage, edgeToEdge && ui.edgeToEdgeImage]}>
      <Image source={{ uri }} style={ui.avatarImage} onError={() => setFailedUri(uri)} />
    </View>;
  }
  if (!onAdd) {
    return <View style={[ui.groupImage, ui.groupImageEmpty, edgeToEdge && ui.edgeToEdgeImage]}>
      <AppIcon name="image" size={spacing.xxl} color={colors.textMuted} />
    </View>;
  }
  return <Pressable accessibilityRole="button" accessibilityLabel={label ?? "Add a photo"} onPress={onAdd}
    style={({ pressed }) => [ui.groupImage, ui.groupImageEmpty, edgeToEdge && ui.edgeToEdgeImage, pressed && ui.pressed]}>
    <AppIcon name="plus" size={spacing.xxl} color={colors.textMuted} />
  </Pressable>;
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
          color={id === SELF ? colors.primaryTintBorder : friend?.color ?? colors.sky}
          photoUri={id === SELF ? onboarding.photoUri : friend?.photoUri} />
      </View>;
    })}
  </View>;
}

export function GroupsHeader({ back, onBack }: { back?: string; onBack?: () => void }) {
  const router = useRouter();
  if (!back) return null;
  return <View style={ui.header}>
    <Pressable accessibilityRole="button" hitSlop={spacing.md}
      onPress={onBack ?? (() => router.canGoBack() ? router.back() : router.replace("/groups"))} style={[ui.row, ui.headerBack]}>
      <View style={ui.iconButton}><AppIcon name="chevron-left" size={18} /></View>
      <Text numberOfLines={1} style={ui.headerBackText}>{back}</Text>
    </Pressable>
  </View>;
}

/**
 * Page title. `edit` (e.g. a pencil) sits right after the text; `action` is
 * pushed to the far right. Long titles stop at two lines with "...".
 */
export function GroupsTitle({ children, action, edit }: { children: ReactNode; action?: ReactNode; edit?: ReactNode }) {
  return <View style={ui.row}>
    <View style={[ui.flex, ui.titleWithEdit]}>
      <Text accessibilityRole="header" numberOfLines={2} ellipsizeMode="tail"
        style={[groupFont.title, ui.groupTitle, ui.titleText]}>{children}</Text>
      {edit}
    </View>
    {action}
  </View>;
}

export function GroupsScreen({ back, home = false, onBack, footer, overlay, children }: {
  back?: string; home?: boolean; onBack?: () => void; footer?: ReactNode;
  /** Absolutely positioned extras (e.g. a Toast) drawn above the content. */
  overlay?: ReactNode; children: ReactNode;
}) {
  // Only the My Groups page (home) has the floating tab bar; detail pages just
  // clear the device's bottom inset.
  const tabBarSpace = useTabBarSpace();
  const { bottom } = useSafeAreaInsets();
  const bottomSpace = home ? tabBarSpace : bottom + spacing.xl;
  const tabScroll = useTabBarScroll(home);
  const onTabScroll = home ? tabScroll : undefined;
  return <SafeAreaView edges={["top", "left", "right"]} style={ui.screen}>
    <ScreenBackground />
    <GroupsHeader back={back} onBack={onBack} />
    <KeyboardAvoidingView style={ui.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" onScroll={onTabScroll} scrollEventThrottle={16}
        contentContainerStyle={[ui.content, !footer && { paddingBottom: bottomSpace }]}>{children}</ScrollView>
      {footer && <View style={[ui.footer, { paddingBottom: bottomSpace }]}>{footer}</View>}
    </KeyboardAvoidingView>
    {overlay}
  </SafeAreaView>;
}

export function Icon({ label, glyph, onPress, disabled, color }: { label: string; glyph: IconName; onPress: () => void; disabled?: boolean; color?: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
    hitSlop={spacing.sm} onPress={onPress} disabled={disabled}
    style={({ pressed }) => [ui.iconButton, pressed && ui.pressed]}>
    <AppIcon name={glyph} size={18} color={disabled ? colors.textMuted : color} />
  </Pressable>;
}

export function EditButton({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    hitSlop={spacing.sm} style={({ pressed }) => [ui.iconButton, pressed && ui.pressed]}>
    <GroupIcon name="pencil" size={18} />
  </Pressable>;
}

/**
 * Footer strip for any pending invite card (groups and plans), so every invite
 * looks the same. Compact, secondary-weight buttons: Decline (outline) on the
 * left, Accept (soft blue) on the right. `bleed` stretches the strip to the
 * edges of a padded card.
 */
export function InviteActions({ accept, decline, bleed = false }: { accept: () => void; decline: () => void; bleed?: boolean }) {
  return <View style={[ui.row, ui.inviteFooter, ui.inviteActions, bleed && ui.planInviteFooter]}>
    <Button size="compact" variant="secondary" label="Decline invite" onPress={decline}
      style={ui.inviteButton} />
    <Button size="compact" variant="secondary" label="Accept invite" onPress={accept}
      style={[ui.inviteButton, ui.inviteAccept]} />
  </View>;
}

/** Plan invite footer. Same look as group invites. */
export function PlanInviteActions({ accept, decline }: { accept: () => void; decline: () => void }) {
  return <InviteActions accept={accept} decline={decline} bleed />;
}

/**
 * Popup shell. `title` sits in the same row as the close X (never a separate
 * row above it). `field` (e.g. a search input) can take the title's place.
 */
export function Panel({ children, close, title, field }: {
  children?: ReactNode; close: () => void; title?: string; field?: ReactNode;
}) {
  return <Modal visible transparent animationType="fade" onRequestClose={close}>
    <KeyboardAvoidingView style={ui.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Pressable accessibilityLabel="Dismiss dialog" onPress={close} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={ui.panel}>
        <View style={title || field ? ui.row : ui.close}>
          {title && <Text accessibilityRole="header" style={[groupFont.subtitle, ui.flex]}>{title}</Text>}
          {field && <View style={ui.flex}>{field}</View>}
          <Icon label="Cancel" glyph="close" onPress={close} />
        </View>
        {children}
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

export function TextDialog({ title, placeholder, initial = "", save, close }: {
  title: string; placeholder: string; initial?: string; save: (value: string) => void; close: () => void;
}) {
  const [value, setValue] = useState(initial);
  function saveAndClose() {
    const trimmed = value.trim();
    if (trimmed && trimmed !== initial) save(trimmed);
    close();
  }

  return <Panel close={close} title={title}>
    <TextInput accessibilityLabel={title} value={value} onChangeText={setValue} placeholder={placeholder}
      placeholderTextColor={colors.textMuted} selectionColor={colors.primary} autoFocus maxLength={60}
      returnKeyType="done" onSubmitEditing={saveAndClose} style={ui.editDialogInput} />
    <PopupActions><Button size="compact" label="Done" onPress={saveAndClose} /></PopupActions>
  </Panel>;
}

export function InviteStatus({ label, onPress }: { label: string; onPress?: () => void }) {
  const text = <Text style={[groupFont.captionLabel, ui.statusBadgeText]}>{label}</Text>;
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: true }}
      hitSlop={spacing.sm} onPress={onPress}
      style={({ pressed }) => [ui.pill, ui.statusBadge, pressed && ui.pressed]}>
      {text}
    </Pressable>
  ) : <View style={[ui.pill, ui.statusBadge]}>{text}</View>;
}

export function FriendRow({ id, added, onPress, recommended, status }: {
  id: string; added: boolean; onPress: () => void; recommended?: boolean; status?: string;
}) {
  const friend = useApp().friends.find((entry) => entry.id === id);
  if (!friend) return null;
  return <View style={ui.row}>
    <View style={ui.flex}>
      <InviteeTag friend={friend} recommended={recommended} />
    </View>
    {status ? <InviteStatus label={status} />
      : added ? <InviteStatus label="Invited" onPress={onPress} />
        : <Button size="compact" label="Invite" variant="secondary" trailingIcon="plus" onPress={onPress} />}
  </View>;
}

export function InviteDialog({ selected, invite, close, statusFor }: {
  selected: string[]; invite: (id: string) => void; close: () => void; statusFor?: (id: string) => string | undefined;
}) {
  const [query, setQuery] = useState("");
  const [changes, setChanges] = useState<string[]>([]);
  const matches = useApp().friends.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return <Panel close={close} field={
    <View style={[ui.inviteField, ui.inviteSearchOutline]}>
      <SearchIcon />
      <TextInput accessibilityLabel="Who do you want to invite?" placeholder="Who do you want to invite?" placeholderTextColor={colors.textMuted}
        value={query} onChangeText={setQuery} autoCorrect={false} style={ui.inviteInput} />
    </View>
  }>
    <ScrollView keyboardShouldPersistTaps="handled" style={ui.inviteList} contentContainerStyle={ui.inviteContent}>
      {matches.map(({ id }) => {
        const changed = changes.includes(id);
        return <FriendRow key={id} id={id} added={selected.includes(id) !== changed}
          onPress={() => setChanges((current) => current.includes(id)
            ? current.filter((entry) => entry !== id) : [...current, id])}
          status={statusFor?.(id)} />;
      })}
      {!matches.length && <Text style={groupFont.muted}>No friends found.</Text>}
    </ScrollView>
    <PopupActions><Button size="compact" label="Done" onPress={() => {
      changes.forEach(invite);
      close();
    }} /></PopupActions>
  </Panel>;
}

function SearchIcon() {
  return <AppIcon name="search" size={18} color={colors.primaryDark} />;
}

export function InviteFriendButton({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityRole="button" style={[ui.inviteField, ui.inviteSearchOutline]} onPress={onPress}>
    <SearchIcon /><Text style={groupFont.muted}>Who do you want to invite?</Text>
  </Pressable>;
}

export function Pager({ page, count, onChange }: { page: number; count: number; onChange: (page: number) => void }) {
  return <View style={ui.pager}>
    <Icon label="Previous page" glyph="chevron-left" disabled={page === 0} onPress={() => onChange(page - 1)} />
    <Text style={groupFont.captionLabel}>{page + 1} of {count}</Text>
    <Icon label="Next page" glyph="chevron-right" disabled={page >= count - 1} onPress={() => onChange(page + 1)} />
  </View>;
}

export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function CalendarGrid({ selected, choose, planCounts, dayColors }: {
  selected: string; choose: (date: string) => void; planCounts?: ReadonlyMap<string, number>;
  /** Fill color (an `eventColors` pastel) for each day that has an event. */
  dayColors?: ReadonlyMap<string, string>;
}) {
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
      <Text style={[groupFont.subtitle, ui.flex, ui.calendarMonth]}>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</Text>
      <Icon label="Previous month" glyph="chevron-left" color={colors.primary} onPress={() => setOffset(offset - 1)} />
      <Icon label="Next month" glyph="chevron-right" color={colors.primary} onPress={() => setOffset(offset + 1)} />
    </View>
    <View style={[ui.calendarRow, ui.weekdays]}>
      {["S", "M", "T", "W", "T", "F", "S"].map((letter, index) => (
        <Text key={index} style={[groupFont.faint, ui.calendarCell, ui.calendarText]}>{letter}</Text>
      ))}
    </View>
    {Array.from({ length: rows }, (_, row) => <View key={row} style={ui.calendarRow}>
      {Array.from({ length: 7 }, (_, col) => {
        const day = row * 7 + col - start + 1;
        if (day < 1 || day > length) return <View key={col} style={ui.calendarCell} />;
        const key = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const active = selected === key;
        const planCount = planCounts?.get(key) ?? 0;
        const fill = dayColors?.get(key);
        const isToday = key === DEMO_DATE;
        const dayLabel = dateFromKey(key).toLocaleDateString("en-US", { dateStyle: "full" });
        return <Pressable key={col} accessibilityRole="button" accessibilityState={{ selected: active }}
          accessibilityLabel={planCount ? `${dayLabel}, ${planCount} ${planCount === 1 ? "plan" : "plans"}` : dayLabel}
          style={ui.calendarCell} onPress={() => { choose(key); setOffset(0); }}>
          <View style={ui.day}>
            {fill && !active && <View style={[ui.dayFill, { backgroundColor: fill }]} />}
            {active && <Svg width="100%" height="100%" viewBox="0 0 32 32" style={StyleSheet.absoluteFill}>
              <Path d="M13.5 4.4 Q16 0.6 18.5 4.4 Q23 10 27.6 13.5 Q31.4 16 27.6 18.5 Q23 22 18.5 27.6 Q16 31.4 13.5 27.6 Q9 22 4.4 18.5 Q0.6 16 4.4 13.5 Q9 10 13.5 4.4Z"
                fill={colors.primaryDark} />
            </Svg>}
            <Text style={[groupFont.muted, ui.calendarText, (fill || isToday) && ui.dayStrong, isToday && !active && ui.today, active && ui.onPrimary]}>{day}</Text>
          </View>
          {planCounts && !dayColors && <View style={ui.dayMarkerSlot}>
            {planCount > 0 && <View style={ui.dayMarker} />}
          </View>}
        </Pressable>;
      })}
    </View>)}
  </View>;
}

export function PlaceTile({ space, selected, favorite, detail, onPress, onEdit }: {
  space: Space; selected?: boolean; favorite?: boolean; detail?: boolean; onPress?: () => void; onEdit?: () => void;
}) {
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const photo = space.photoUrl;
  const style = [ui.card, ui.place, detail && ui.placeDetail, selected && ui.selected];
  const content = <>
    <View style={[ui.placeThumbnail, detail && ui.placeDetailPhoto, detail && { backgroundColor: space.heroColor }]}>
      {photo && photo !== failedPhoto
        ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setFailedPhoto(photo)} />
        : detail ? <AppIcon name="image" size={spacing.xxl} color={colors.textSecondary} />
          : <Text style={ui.placeEmoji}>{space.emoji || "📍"}</Text>}
    </View>
    <View style={[ui.placeInfo, detail && ui.placeDetailInfo, onEdit ? ui.editableContent : undefined]}>
      <View style={ui.row}>
        <Text style={[groupFont.subtitle, ui.flex]}>{space.name}</Text>
        {favorite && <AppIcon name="heart-pressed" size={16} />}
      </View>
      <Text style={groupFont.muted}>
        {detail ? [space.type, space.distance].filter(Boolean).join(" · ") : space.distance}
      </Text>
      {detail && !!space.description && <Text style={groupFont.body}>{space.description}</Text>}
      {space.tags.some(({ label }) => /wheelchair accessible/i.test(label)) && <View accessible accessibilityLabel="Wheelchair accessible">
        <GroupIcon name="wheelchair" size={18} />
      </View>}
    </View>
    {onEdit && <View style={ui.cornerEdit}><Icon glyph="map-pin" label="Edit location" onPress={onEdit} /></View>}
  </>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityState={{ selected }}
    style={({ pressed }) => [style, pressed && ui.pressed]} onPress={onPress}>{content}</Pressable>
    : <View style={style}>{content}</View>;
}

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm, paddingBottom: spacing.md, minHeight: 48 },
  headerBack: { flexShrink: 1, marginRight: spacing.md },
  headerBackText: { ...font.title, flexShrink: 1, fontWeight: "700" },
  headerMenu: { marginLeft: "auto" },
  groupTitle: { color: colors.primaryDark, letterSpacing: -0.5 },
  titleWithEdit: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  titleText: { flexShrink: 1 },
  blueSurface: { backgroundColor: colors.primaryTint },
  skySurface: { backgroundColor: groupAccents.skyTint },
  tealSurface: { backgroundColor: groupAccents.tealTint },
  neutralSurface: { backgroundColor: colors.surface },
  inviteSearchOutline: { backgroundColor: colors.bg, borderColor: colors.primaryDark },
  statusBadge: { maxWidth: "50%", backgroundColor: groupAccents.tealTint, borderWidth: 0 },
  statusBadgeText: { color: groupAccents.tealInk, textAlign: "center" },
  groupTag: { ...groupFont.captionLabel, color: colors.tagBlueText, backgroundColor: colors.tagBlueBg,
    borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, overflow: "hidden" },
  classifierTag: { ...font.body, fontWeight: "600", color: colors.text, backgroundColor: colors.surface, borderRadius: radius.sm },
  content: { gap: spacing.md, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, paddingTop: spacing.md },
  footer: { paddingHorizontal: spacing.xl, paddingVertical: spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  iconButton: { width: 28, height: 28, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  cornerEdit: { position: "absolute", top: spacing.sm, right: spacing.sm },
  editableContent: { paddingRight: spacing.xxl + spacing.md },
  groupMembers: { flexDirection: "row", flexWrap: "wrap" },
  groupImage: { flex: 1, borderRadius: radius.lg, overflow: "hidden", borderWidth: spacing.xs,
    borderColor: colors.primaryTintBorder, backgroundColor: colors.primaryTint, alignItems: "center", justifyContent: "center" },
  groupImageEmpty: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  edgeToEdgeImage: { borderWidth: 0, borderRadius: 0 },
  memberPortrait: { borderRadius: radius.pill, borderWidth: 2, borderColor: colors.bg, marginRight: -spacing.xs },
  wrap: { flexWrap: "wrap" },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.card },
  inviteFooter: { justifyContent: "center", padding: spacing.md, backgroundColor: groupAccents.skyTint,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  planInviteCard: { overflow: "hidden" },
  inviteActions: { gap: spacing.md },
  inviteButton: { flex: 1 },
  inviteAccept: { backgroundColor: colors.primaryTint, borderColor: colors.primaryTintBorder },
  planInviteFooter: { marginHorizontal: -spacing.lg, marginBottom: -spacing.lg },
  pill: { borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
  darkPill: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  darkText: { color: colors.primaryDark },
  selected: { backgroundColor: colors.primaryTintBorder, borderColor: colors.primaryDark },
  onPrimary: { color: colors.textOnPrimary },
  // Event day: a pastel circle behind the number, in the first event's color.
  dayFill: { position: "absolute", top: spacing.xs / 2, bottom: spacing.xs / 2, left: spacing.xs / 2, right: spacing.xs / 2, borderRadius: radius.pill },
  dayStrong: { color: colors.text, fontWeight: "600" },
  today: { color: colors.primary, fontWeight: "700" },
  muted: { color: colors.textMuted },
  pressed: { opacity: 0.7 },
  editDialogInput: { ...font.body, minHeight: spacing.xxl + spacing.lg, paddingHorizontal: spacing.md,
    paddingVertical: spacing.md, borderRadius: radius.md, backgroundColor: colors.primaryTint,
    borderWidth: 1, borderColor: colors.primaryTintBorder },
  overlay: { flex: 1, justifyContent: "center", backgroundColor: colors.overlay },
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
  personName: { ...groupFont.captionLabel, color: colors.primaryDark, backgroundColor: colors.primaryTintBorder,
    alignSelf: "flex-start", borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 2, overflow: "hidden" },
  inviteField: { flexDirection: "row", alignItems: "center", gap: spacing.sm, minHeight: 46,
    paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  inviteInput: { ...groupFont.body, flex: 1, minHeight: 44, paddingVertical: spacing.xs },
  inviteList: { flexGrow: 0, flexShrink: 1 },
  inviteContent: { gap: spacing.lg, paddingVertical: spacing.xs },
  pager: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xl, paddingVertical: spacing.sm },
  // White card, black dates; only the month name and arrows are blue.
  calendar: { overflow: "hidden", backgroundColor: colors.card },
  calendarMonth: { color: colors.primary },
  calendarText: { color: colors.text },
  calendarHeader: { backgroundColor: colors.card, marginTop: -spacing.lg, marginHorizontal: -spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  calendarRow: { flexDirection: "row", alignItems: "center" },
  weekdays: { marginTop: spacing.md, marginBottom: spacing.sm },
  calendarCell: { flex: 1, alignItems: "center", textAlign: "center" },
  day: { width: spacing.xxl + spacing.sm, maxWidth: "100%", height: spacing.xxl + spacing.sm, alignItems: "center", justifyContent: "center" },
  dayMarkerSlot: { height: spacing.sm, justifyContent: "center" },
  dayMarker: { width: spacing.xs, height: spacing.xs, borderRadius: radius.pill, backgroundColor: groupAccents.tealInk },
  place: { flexDirection: "row", alignItems: "stretch", overflow: "hidden", gap: 0, padding: 0 },
  placeThumbnail: { width: "30%", minHeight: 96, backgroundColor: colors.primaryTint, alignItems: "center", justifyContent: "center" },
  placeDetail: { flexDirection: "column" },
  placeDetailPhoto: { width: "100%", aspectRatio: 2 },
  placeDetailInfo: { flex: 0, padding: spacing.lg },
  placeEmoji: { fontSize: 30 },
  placeInfo: { flex: 1, justifyContent: "center", padding: spacing.md, gap: spacing.xs },
});

/** Stable pastel per group, picked from the event color bank by a hash of its id. */
export function groupCardColor(id: string): string {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const palette = Object.values(eventColors);
  return palette[(h >>> 0) % palette.length];
}

/**
 * A group in the My Groups list, separate from `SpaceCard`: a square photo on the
 * left (as tall as the text), then name, member count, and avatars.
 */
export function GroupCard({ group, friends, photo, onOpen, onAddPhoto, photoAction }: {
  group: Group;
  friends: Friend[];
  photo?: string;
  onOpen: () => void;
  /** No photo yet: the photo slot becomes a centered plus that adds one. */
  onAddPhoto?: () => void;
  /** Change-photo button on the photo's corner (shown only when there is a photo). */
  photoAction?: ReactNode;
}) {
  const count = group.memberIds.length;
  return (
    <View style={cardUi.card}>
      <View style={[cardUi.content, { backgroundColor: groupCardColor(group.id) }]}>
        <View style={cardUi.photo} pointerEvents="none">
          {photo || !onAddPhoto ? <GroupImage uri={photo} edgeToEdge /> : null}
        </View>
        <View style={cardUi.body} pointerEvents="none">
          <View style={cardUi.titleRow}>
            <Text style={cardUi.title} numberOfLines={2} ellipsizeMode="tail">{group.name}</Text>
            <AppIcon name="chevron-right" size={16} color={colors.textSecondary} />
          </View>
          <Text style={cardUi.meta}>{count} {count === 1 ? "member" : "members"}</Text>
          <GroupMembers memberIds={group.memberIds} friends={friends} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={"Open " + group.name} onPress={onOpen}
          style={({ pressed }) => [StyleSheet.absoluteFill, pressed && cardUi.pressed]} />
        {!photo && onAddPhoto ? (
          <View style={cardUi.photoOverlay}>
            <GroupImage edgeToEdge onAdd={onAddPhoto} label={"Add a photo for " + group.name} />
          </View>
        ) : null}
        {photo && photoAction ? <View style={cardUi.photoAction}>{photoAction}</View> : null}
      </View>
    </View>
  );
}

const GROUP_PHOTO = 96;

const cardUi = StyleSheet.create({
  card: { ...shadow.card, backgroundColor: colors.card, borderRadius: radius.lg },
  content: {
    flexDirection: "row",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  // Square photo that stretches to the text block's height.
  photo: { width: GROUP_PHOTO, minHeight: GROUP_PHOTO },
  body: { flex: 1, padding: spacing.md, gap: spacing.xs, justifyContent: "center" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  title: { ...font.title, flex: 1, fontWeight: "700" },
  meta: { ...font.caption, color: colors.textSecondary },
  pressed: { backgroundColor: colors.primaryTint, opacity: 0.28 },
  // Over the photo's bottom-left corner, clear of the name and chevron.
  photoAction: { position: "absolute", left: spacing.xs, bottom: spacing.xs },
  // Sits above the card's open-group press area so the plus gets the tap.
  photoOverlay: { position: "absolute", left: 0, top: 0, bottom: 0, width: GROUP_PHOTO },
});

export type PendingInvite = (typeof GROUP_INVITES)[number];

/**
 * The one confirmation popup for deleting or declining anything (plans, invites,
 * accounts). Title + X on one row, a short line of text, and the confirm in the
 * lower right. Same look as the "Remove this plan?" popup.
 */
export function ConfirmPanel({ title, message, confirmLabel, onConfirm, close }: {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  close: () => void;
}) {
  return <Panel title={title} close={close}>
    <Text style={groupFont.muted}>{message}</Text>
    <PopupActions>
      <Button size="compact" label={confirmLabel} onPress={() => {
        close();
        onConfirm();
      }} />
    </PopupActions>
  </Panel>;
}

/** Confirm popup for declining a group invite (My Groups and the full invite list). */
export function DeclineInvitePanel({ invite, onDecline, close }: {
  invite?: PendingInvite; onDecline: (invite: PendingInvite) => void; close: () => void;
}) {
  if (!invite) return null;
  return <ConfirmPanel title="Decline this invite?" message="The other group members won't see that you declined."
    confirmLabel="Yes, decline" onConfirm={() => onDecline(invite)} close={close} />;
}

/** A pending group invite: who invited you, members, and the shared invite footer. */
export function InviteCard({ invite, friends, onAccept, onDecline, width }: {
  invite: PendingInvite;
  friends: Friend[];
  onAccept: () => void;
  onDecline: () => void;
  /** Fixed width, for the horizontal row. */
  width?: number;
}) {
  const inviterName = friends.find(({ id }) => id === invite.inviterId)?.name.split(" ")[0] ?? "A friend";
  const count = invite.memberIds.length;
  return (
    <View style={[cardUi.card, { backgroundColor: colors.card }, width != null && { width }]}>
      <View style={[inviteUi.inviteContent, width != null && inviteUi.fill]}>
        <View style={inviteUi.inviteBody}>
          <Text style={inviteUi.inviteTitle} numberOfLines={2} ellipsizeMode="tail">
            {inviterName} has invited you to {invite.name}!
          </Text>
          <Text style={cardUi.meta}>{count} {count === 1 ? "member" : "members"}</Text>
          <GroupMembers memberIds={invite.memberIds} friends={friends} />
        </View>
        <InviteActions decline={onDecline} accept={onAccept} />
      </View>
    </View>
  );
}

const inviteUi = StyleSheet.create({
  inviteContent: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    overflow: "hidden",
    justifyContent: "space-between",
  },
  fill: { flex: 1 },
  inviteBody: { padding: spacing.md, gap: spacing.xs },
  inviteTitle: { ...font.title, fontWeight: "700" },
});
