import { Stack, useRouter } from "expo-router";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon as AppIcon, type IconName } from "../../../components/Icon";
import { SELF, type Friend } from "../../../data/friends";
import { GROUP_INVITES, GROUP_INVITE_RESPONSES, type Group, type PlanDetails } from "../../../data/plans";
import type { Space } from "../../../data/spaces";
import { useApp } from "../../../state/AppStore";
import { PopupActions } from "../../../components/PopupActions";
import { colors, font, radius, spacing } from "../../../theme";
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
export function GroupsProvider({ children }: { children: ReactNode }) {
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
    {children}
  </GroupsContext.Provider>;
}

export default function GroupsLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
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

/**
 * Group photo. With no photo it's a gray placeholder: a plus to upload one
 * when `onAdd` is given, otherwise a plain image icon.
 */
export function GroupImage({ uri, onAdd, label }: { uri?: string; onAdd?: () => void; label?: string }) {
  const [failedUri, setFailedUri] = useState<string>();
  if (uri && uri !== failedUri) {
    return <View style={ui.groupImage}>
      <Image source={{ uri }} style={ui.avatarImage} onError={() => setFailedUri(uri)} />
    </View>;
  }
  if (!onAdd) {
    return <View style={[ui.groupImage, ui.groupImageEmpty]}>
      <AppIcon name="image" size={spacing.xxl} color={colors.textMuted} />
    </View>;
  }
  return <Pressable accessibilityRole="button" accessibilityLabel={label ?? "Add a photo"} onPress={onAdd}
    style={({ pressed }) => [ui.groupImage, ui.groupImageEmpty, pressed && ui.pressed]}>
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
  const tabScroll = useTabBarScroll();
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

export function Icon({ label, glyph, onPress, disabled }: { label: string; glyph: IconName; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
    hitSlop={spacing.sm} onPress={onPress} disabled={disabled}
    style={({ pressed }) => [ui.iconButton, pressed && ui.pressed]}>
    <AppIcon name={glyph} size={18} color={disabled ? colors.textMuted : undefined} />
  </Pressable>;
}

export function EditButton({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    hitSlop={spacing.sm} style={({ pressed }) => [ui.iconButton, pressed && ui.pressed]}>
    <GroupIcon name="pencil" size={18} />
  </Pressable>;
}

export function Pill({ label, accessibilityLabel, onPress, selected = false, disabled = false, prominent = false, primary = false, trailingIcon }: {
  label: string; accessibilityLabel?: string; onPress: () => void; selected?: boolean; disabled?: boolean; prominent?: boolean;
  /** Filled primary-color action (e.g. "New Group"). Not a selection state. */
  primary?: boolean;
  /** Icon shown to the right of the label (e.g. "plus" for add actions). */
  trailingIcon?: IconName;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ selected, disabled }} disabled={disabled}
    hitSlop={spacing.xs} onPress={onPress} style={({ pressed }) => [ui.pill, trailingIcon && ui.pillWithIcon, (selected || primary) && ui.pillActive, disabled && ui.disabled, pressed && primary && ui.pressed]}>
    <Text style={[ui.pillLabel, prominent && ui.classifierLabel, (selected || primary) && ui.onPrimary]}>{label}</Text>
    {trailingIcon && <AppIcon name={trailingIcon} size={16} color={selected || primary ? colors.textOnPrimary : undefined} />}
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
    <Pressable accessibilityRole="button" onPress={decline} hitSlop={spacing.xs}
      style={({ pressed }) => [ui.inviteButton, ui.inviteDecline, pressed && ui.pressed]}>
      <Text style={ui.inviteButtonLabel}>Decline invite</Text>
    </Pressable>
    <Pressable accessibilityRole="button" onPress={accept} hitSlop={spacing.xs}
      style={({ pressed }) => [ui.inviteButton, ui.inviteAccept, pressed && ui.pressed]}>
      <Text style={[ui.inviteButtonLabel, ui.inviteAcceptLabel]}>Accept invite</Text>
    </Pressable>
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
export function Panel({ children, close, title, field, saveAndClose, hideCloseButton = false }: {
  children?: ReactNode; close: () => void; title?: string; field?: ReactNode; saveAndClose?: () => void; hideCloseButton?: boolean;
}) {
  return <Modal visible transparent animationType="fade" onRequestClose={close}>
    <KeyboardAvoidingView style={ui.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Pressable accessibilityLabel="Dismiss dialog" onPress={close} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={ui.panel}>
        {(title || field || !hideCloseButton) && <View style={title || field ? ui.row : ui.close}>
          {title && <Text accessibilityRole="header" style={[groupFont.subtitle, ui.flex]}>{title}</Text>}
          {field && <View style={ui.flex}>{field}</View>}
          {!hideCloseButton && <Icon label={saveAndClose ? "Save and close" : "Close dialog"} glyph="close" onPress={saveAndClose ?? close} />}
        </View>}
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
    <PopupActions><Pill label="Done" primary onPress={saveAndClose} /></PopupActions>
  </Panel>;
}

export function InviteStatus({ label }: { label: string }) {
  return <View style={[ui.pill, ui.statusBadge]}>
    <Text style={[groupFont.captionLabel, ui.darkText, ui.statusBadgeText]}>{label}</Text>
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
      : <Pill label={added ? addedLabel : "Invite"} trailingIcon={added ? undefined : "plus"} selected={added} onPress={onPress} />}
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
      <TextInput accessibilityLabel="Who do you want to invite?" placeholder="Who do you want to invite?" placeholderTextColor={colors.textMuted}
        value={query} onChangeText={setQuery} autoCorrect={false} style={ui.inviteInput} />
    </View>
  }>
    <ScrollView keyboardShouldPersistTaps="handled" style={ui.inviteList} contentContainerStyle={ui.inviteContent}>
      {matches.map(({ id }) => <FriendRow key={id} id={id} added={selected.includes(id)} onPress={() => invite(id)} addedLabel={addedLabel} status={statusFor?.(id)} />)}
      {!matches.length && <Text style={groupFont.muted}>No friends found.</Text>}
    </ScrollView>
    <PopupActions><Pill label="Done" primary onPress={close} /></PopupActions>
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

export function CenteredAction({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <View style={ui.centeredAction}><Pill label={label} onPress={onPress} disabled={disabled} /></View>;
}

export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function CalendarGrid({ selected, choose, planCounts }: {
  selected: string; choose: (date: string) => void; planCounts?: ReadonlyMap<string, number>;
}) {
  const date = dateFromKey(selected);
  const [offset, setOffset] = useState(0);
  const month = new Date(date.getFullYear(), date.getMonth() + offset, 1);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const start = month.getDay();
  const length = new Date(year, monthIndex + 1, 0).getDate();
  const rows = Math.ceil((start + length) / 7);

  return <View style={[ui.card, ui.blueSurface, ui.calendar]}>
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
        const planCount = planCounts?.get(key) ?? 0;
        const dayLabel = dateFromKey(key).toLocaleDateString("en-US", { dateStyle: "full" });
        return <Pressable key={col} accessibilityRole="button" accessibilityState={{ selected: active }}
          accessibilityLabel={planCount ? `${dayLabel}, ${planCount} ${planCount === 1 ? "plan" : "plans"}` : dayLabel}
          style={ui.calendarCell} onPress={() => { choose(key); setOffset(0); }}>
          <View style={ui.day}>
            {active && <Svg width="100%" height="100%" viewBox="0 0 32 32" style={StyleSheet.absoluteFill}>
              <Path d="M13.5 4.4 Q16 0.6 18.5 4.4 Q23 10 27.6 13.5 Q31.4 16 27.6 18.5 Q23 22 18.5 27.6 Q16 31.4 13.5 27.6 Q9 22 4.4 18.5 Q0.6 16 4.4 13.5 Q9 10 13.5 4.4Z"
                fill={colors.primaryDark} />
            </Svg>}
            <Text style={[groupFont.muted, active && ui.onPrimary]}>{day}</Text>
          </View>
          {planCounts && <View style={ui.dayMarkerSlot}>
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
  const style = [ui.card, ui.place, selected && ui.selected];
  const content = <>
    <View style={ui.placeThumbnail}>
      {photo && photo !== failedPhoto
        ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setFailedPhoto(photo)} />
        : <Text style={ui.placeEmoji}>{space.emoji || "📍"}</Text>}
    </View>
    <View style={[ui.placeInfo, onEdit ? ui.editableContent : undefined]}>
      <View style={ui.row}>
        <Text style={[groupFont.subtitle, ui.flex]}>{space.name}</Text>
        {favorite && <AppIcon name="heart-pressed" size={16} />}
      </View>
      <Text style={groupFont.muted}>{detail ? (space.description || space.distance) : space.distance}</Text>
      {space.tags.some(({ label }) => /wheelchair accessible/i.test(label)) && <View accessible accessibilityLabel="Wheelchair accessible">
        <GroupIcon name="wheelchair" size={18} />
      </View>}
    </View>
    {onEdit && <View style={ui.cornerEdit}><EditButton label="Edit location" onPress={onEdit} /></View>}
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
  memberPortrait: { borderRadius: radius.pill, borderWidth: 2, borderColor: colors.bg, marginRight: -spacing.xs },
  wrap: { flexWrap: "wrap" },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.card },
  inviteFooter: { justifyContent: "center", padding: spacing.md, backgroundColor: groupAccents.skyTint,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  planInviteCard: { overflow: "hidden" },
  inviteActions: { gap: spacing.md },
  inviteButton: { flex: 1, minHeight: 36, borderRadius: radius.pill, alignItems: "center", justifyContent: "center",
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1.5 },
  inviteDecline: { backgroundColor: colors.card, borderColor: colors.border },
  inviteAccept: { backgroundColor: colors.primaryTint, borderColor: colors.primaryTintBorder },
  inviteButtonLabel: { ...font.caption, fontWeight: "600", color: colors.text },
  inviteAcceptLabel: { color: colors.primaryDark },
  planInviteFooter: { marginHorizontal: -spacing.lg, marginBottom: -spacing.lg },
  pillWithIcon: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  pill: { borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
  pillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pillLabel: { ...font.caption, fontWeight: "600" },
  classifierLabel: { ...font.label, fontWeight: "700" },
  centeredAction: { alignItems: "center" },
  darkPill: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  darkText: { color: colors.primaryDark },
  selected: { backgroundColor: colors.primaryTintBorder, borderColor: colors.primaryDark },
  onPrimary: { color: colors.textOnPrimary },
  muted: { color: colors.textMuted },
  disabled: { opacity: 0.55 },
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
  inviteList: { flexGrow: 0 },
  inviteContent: { gap: spacing.lg, paddingVertical: spacing.xs },
  pager: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xl, paddingVertical: spacing.sm },
  calendar: { overflow: "hidden" },
  calendarHeader: { backgroundColor: colors.bg, marginTop: -spacing.lg, marginHorizontal: -spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  calendarRow: { flexDirection: "row", alignItems: "center" },
  weekdays: { marginTop: spacing.md, marginBottom: spacing.sm },
  calendarCell: { flex: 1, alignItems: "center", textAlign: "center" },
  day: { width: spacing.xxl + spacing.sm, maxWidth: "100%", height: spacing.xxl + spacing.sm, alignItems: "center", justifyContent: "center" },
  dayMarkerSlot: { height: spacing.sm, justifyContent: "center" },
  dayMarker: { width: spacing.xs, height: spacing.xs, borderRadius: radius.pill, backgroundColor: groupAccents.tealInk },
  place: { flexDirection: "row", alignItems: "stretch", overflow: "hidden", gap: 0, padding: 0 },
  placeThumbnail: { width: "30%", minHeight: 96, backgroundColor: colors.primaryTint, alignItems: "center", justifyContent: "center" },
  placeEmoji: { fontSize: 30 },
  placeInfo: { flex: 1, justifyContent: "center", padding: spacing.md, gap: spacing.xs },
});
