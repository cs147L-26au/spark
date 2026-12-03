import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useIsFocused, useRouter } from "expo-router";
import { AnimatedIn } from "../../components/AnimatedIn";
import { Bounceable } from "../../components/Bounceable";
import { tapLight } from "../../components/haptics";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckOutButton } from "../../components/checkin/CheckOutButton";
import { CheckinScaffold, InfoLink } from "../../components/checkin/CheckinScaffold";
import { Icon } from "../../components/checkin/Icon";
import { HIDDEN_INFO, InfoModal } from "../../components/checkin/InfoModal";
import { Avatar, InterestChips, SparkSticker } from "../../components/checkin/People";
import { useCheckinParams } from "../../components/checkin/useCheckinSpace";
import {
  checkedInAgoLabel,
  getCheckinRoster,
  liveToCheckinPerson,
  type CheckinPerson,
} from "../../data/people";
import { isLiveId } from "../../services/live";
import { useApp } from "../../state/AppStore";
import { checkinColors, colors, font, radius, shadow, spacing } from "../../theme";

/** Steps 6 + 7 — other checked-in users, hidden users, and sending a spark. */
export default function CheckinUsersScreen() {
  const router = useRouter();
  const { spaceId, space } = useCheckinParams();
  const { onboarding, visibilityPrefs, sendSpark, hasSparked, isMutual, liveUsersAt } = useApp();
  const liveUsers = liveUsersAt(spaceId);
  const [selected, setSelected] = useState<string | null>(null);
  const [hiddenOpen, setHiddenOpen] = useState(false);
  const [showHiddenInfo, setShowHiddenInfo] = useState(false);
  const [sentTo, setSentTo] = useState<CheckinPerson | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // Real people on other phones (Supabase) first, then the generated roster.
  const roster = useMemo(
    () =>
      space
        ? [
            ...liveUsers.map((u) => liveToCheckinPerson(u, onboarding.interests)),
            ...getCheckinRoster(space.id, space.checkins, onboarding.interests, visibilityPrefs),
          ]
        : [],
    [space, liveUsers, onboarding.interests, visibilityPrefs]
  );
  const visible = roster.filter((p) => !p.hidden);
  const hidden = roster.filter((p) => p.hidden);
  const selectedPerson = visible.find((p) => p.id === selected) ?? null;

  // A real person (another phone) can spark you back at any time. Open the
  // match the moment it lands, once per person, while this screen is in front.
  const focused = useIsFocused();
  const liveMutualIds = visible.filter((p) => isLiveId(p.id) && isMutual(p.id)).map((p) => p.id);
  const announced = useRef<Set<string> | null>(null);
  if (announced.current === null) announced.current = new Set(liveMutualIds);
  const liveMutualKey = liveMutualIds.join(",");
  useEffect(() => {
    const seen = announced.current;
    if (!seen || !focused || sentTo) return;
    const fresh = liveMutualIds.find((id) => !seen.has(id));
    if (!fresh) return;
    seen.add(fresh);
    router.push({ pathname: "/checkin/mutual", params: { spaceId, personId: fresh } });
    // liveMutualKey stands in for the id list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveMutualKey, focused, sentTo, spaceId]);

  const backToSpace = () => router.dismissTo({ pathname: "/space/[id]", params: { id: spaceId } });

  const openMutual = (personId: string) =>
    router.push({ pathname: "/checkin/mutual", params: { spaceId, personId } });

  const spark = () => {
    if (!selectedPerson) return;
    tapLight();
    sendSpark(spaceId, selectedPerson.id);
    setSentTo(selectedPerson);
    setSelected(null);
  };

  const closeSent = () => {
    const p = sentTo;
    setSentTo(null);
    if (!p || !isMutual(p.id)) return;
    // Demo people "spark back" a beat later (decided by the seed). A live person
    // who already sparked you is a match right now.
    announced.current?.add(p.id);
    timer.current = setTimeout(() => openMutual(p.id), 600);
  };

  if (!space) {
    return (
      <CheckinScaffold title="Other checked-in users" onBack={() => router.back()}>
        <Text style={styles.empty}>We couldn't find this space.</Text>
      </CheckinScaffold>
    );
  }

  return (
    <CheckinScaffold
      title="Other checked-in users"
      onBack={backToSpace}
      footer={
        <>
          <CheckinButton
            label={selectedPerson ? `Spark ${selectedPerson.name}!` : "Spark this user!"}
            disabled={!selectedPerson}
            onPress={spark}
          />
          <CheckOutButton spaceId={spaceId} spaceName={space.name} />
        </>
      }
    >
      {/* Hidden users dropdown */}
      <View style={styles.hiddenGroup}>
        <Pressable
          style={[styles.dropdown, hiddenOpen && styles.dropdownOpen]}
          onPress={() => setHiddenOpen((o) => !o)}
          disabled={hidden.length === 0}
          accessibilityRole="button"
          accessibilityState={{ expanded: hiddenOpen }}
          accessibilityLabel={`${hidden.length} hidden users`}
        >
          <Text style={styles.dropdownText}>
            {hidden.length} hidden {hidden.length === 1 ? "user" : "users"}
          </Text>
          {hidden.length > 0 ? (
            <Icon name={hiddenOpen ? "chevronUp" : "chevronDown"} size={18} />
          ) : null}
        </Pressable>

        {hiddenOpen
          ? hidden.map((p) => (
              <View key={p.id} style={styles.card}>
                <Avatar label="?" />
                <View style={styles.cardText}>
                  <Text style={styles.name}>{p.username}</Text>
                  <Text style={styles.meta}>Hidden by your settings: {p.hiddenReason}</Text>
                </View>
              </View>
            ))
          : null}
      </View>

      <InfoLink
        label="About hidden users & visibility settings"
        onPress={() => setShowHiddenInfo(true)}
      />

      {/* Visible users */}
      <View style={styles.list}>
        {visible.length === 0 ? (
          <Text style={styles.empty}>
            No one else is visible here right now. Check back in a bit!
          </Text>
        ) : null}

        {visible.map((p, i) => {
          const sparked = hasSparked(p.id);
          const mutual = isMutual(p.id);
          const isSelected = selected === p.id;
          return (
            <AnimatedIn key={p.id} index={i}>
              <Bounceable
                scaleTo={0.98}
                onPress={() => {
                  if (mutual) openMutual(p.id);
                  else if (!sparked) setSelected(isSelected ? null : p.id);
                }}
                disabled={sparked && !mutual}
                style={[styles.card, isSelected && styles.cardSelected]}
                accessibilityState={{ selected: isSelected, disabled: sparked && !mutual }}
                accessibilityLabel={`${p.name}, ${checkedInAgoLabel(p.minsAgo)}`}
              >
                <Avatar label={p.name[0]} />
                <View style={styles.cardText}>
                  <Text style={styles.name}>{p.name}</Text>
                  <Text style={styles.meta}>{checkedInAgoLabel(p.minsAgo)}</Text>
                  <InterestChips interests={p.interests} />
                  {mutual ? (
                    <View style={[styles.badge, styles.badgeMutual]}>
                      <View style={styles.badgeRow}>
                        <Icon name="sparkle" size={14} color={checkinColors.ink} />
                        <Text style={styles.badgeText}>Sparked you back · Meet up</Text>
                        <Icon name="chevronRight" size={14} color={checkinColors.ink} />
                      </View>
                    </View>
                  ) : sparked ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeTextMuted}>Spark sent · waiting to hear back</Text>
                    </View>
                  ) : null}
                </View>
                {sparked ? <SparkSticker /> : null}
              </Bounceable>
            </AnimatedIn>
          );
        })}
      </View>

      <InfoModal
        visible={showHiddenInfo}
        title={HIDDEN_INFO.title}
        rows={HIDDEN_INFO.rows}
        onClose={() => setShowHiddenInfo(false)}
      />
      <InfoModal
        visible={sentTo !== null}
        title={`Spark sent to ${sentTo?.name ?? ""}`}
        body="You'll be notified if they spark you back. Nothing else is shared until then."
        onClose={closeSent}
      />
    </CheckinScaffold>
  );
}

const styles = StyleSheet.create({
  hiddenGroup: { gap: spacing.sm },
  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadow.card,
  },
  dropdownOpen: { backgroundColor: checkinColors.subtle },
  // Secondary text: the hidden-users row shouldn't compete with the people list.
  dropdownText: { ...font.caption, color: colors.textSecondary },
  list: { gap: spacing.md },
  // White shadowed card. The transparent border keeps the selected outline
  // from shifting the layout.
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: radius.lg,
    padding: spacing.md,
    backgroundColor: colors.card,
    ...shadow.card,
  },
  cardSelected: { borderColor: checkinColors.primary, backgroundColor: checkinColors.tint },
  cardText: { flex: 1, gap: spacing.xs },
  name: { ...font.label, fontSize: 16, color: checkinColors.ink },
  meta: { ...font.caption, color: checkinColors.textSubtle },
  badge: {
    alignSelf: "flex-start",
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: checkinColors.subtle,
  },
  badgeMutual: { backgroundColor: checkinColors.accent },
  badgeRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  badgeText: { fontSize: 12, fontWeight: "600", color: checkinColors.ink },
  badgeTextMuted: { fontSize: 12, color: checkinColors.textSubtle },
  empty: { ...font.caption, color: checkinColors.textSubtle, textAlign: "center", paddingVertical: spacing.xl },
});
