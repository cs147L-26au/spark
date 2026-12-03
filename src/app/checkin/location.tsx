import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { PlacesMap, type MapMarker } from "../../components/PlacesMap";
import { ProgressBar } from "../../components/ProgressBar";
import { CheckinScaffold, InfoLink } from "../../components/checkin/CheckinScaffold";
import { InfoModal, LOCATION_INFO } from "../../components/checkin/InfoModal";
import { Icon } from "../../components/checkin/Icon";
import { CheerMascot, StarBurst, type BurstOrigin } from "../../components/checkin/CheerBurst";
import { useCheckinParams } from "../../components/checkin/useCheckinSpace";
import { distanceMiles, type Coords } from "../../services/location";
import { useApp } from "../../state/AppStore";
import { checkinColors, colors, font, radius, spacing } from "../../theme";

/** How close (in miles) you must be to a space's coordinates to verify (~400 m, GPS-friendly). */
const VERIFY_RADIUS_MI = 0.25;
const MIN_VERIFY_MS = 1400;

type Status =
  | { kind: "verifying" }
  | { kind: "verified" }
  | { kind: "far"; miles: number }
  | { kind: "no-location" };

/** Step 3 — verify the user is physically at the space. */
function distanceLabelFromMiles(miles: number): string {
  const rounded = miles < 10 ? miles.toFixed(1) : Math.round(miles).toString();
  return `${rounded} ${Number(rounded) === 1 ? "mile" : "miles"}`;
}

export default function CheckinLocationScreen() {
  const router = useRouter();
  const { spaceId, space } = useCheckinParams();
  const { coords, requestLocation } = useApp();
  const [status, setStatus] = useState<Status>({ kind: "verifying" });
  const [progress, setProgress] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  // Where the cheering spark sits, so the stars are thrown from it.
  const [burstFrom, setBurstFrom] = useState<BurstOrigin | null>(null);
  const alive = useRef(true);
  const coordsRef = useRef<Coords | null>(coords);
  coordsRef.current = coords;

  const verify = useCallback(async () => {
    setStatus({ kind: "verifying" });
    setBurstFrom(null);
    setProgress(0);
    const started = Date.now();
    const tick = setInterval(() => {
      setProgress((p) => Math.min(90, p + 6));
    }, 80);

    let c = coordsRef.current;
    if (!c) c = (await requestLocation()).coords;
    const wait = MIN_VERIFY_MS - (Date.now() - started);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    clearInterval(tick);
    if (!alive.current) return;
    setProgress(100);

    if (space?.lat != null && space?.lng != null) {
      if (!c) return setStatus({ kind: "no-location" });
      const miles = distanceMiles(c, { latitude: space.lat, longitude: space.lng });
      setStatus(miles <= VERIFY_RADIUS_MI ? { kind: "verified" } : { kind: "far", miles });
    } else {
      // Curated mock spaces have no coordinates, so there's nothing to compare against.
      setStatus({ kind: "verified" });
    }
  }, [requestLocation, space?.lat, space?.lng]);

  useEffect(() => {
    alive.current = true;
    verify();
    return () => {
      alive.current = false;
    };
  }, [verify]);

  const center = useMemo(() => {
    if (space?.lat != null && space?.lng != null) return { lat: space.lat, lng: space.lng };
    if (coords) return { lat: coords.latitude, lng: coords.longitude };
    return null;
  }, [space?.lat, space?.lng, coords]);

  const markers = useMemo<MapMarker[]>(
    () =>
      space?.lat != null && space?.lng != null
        ? [{ id: space.id, lat: space.lat, lng: space.lng, name: space.name }]
        : [],
    [space?.id, space?.lat, space?.lng, space?.name]
  );

  const placeName = space?.name ?? "this space";
  const message =
    status.kind === "verifying"
      ? "Checking your location…"
      : status.kind === "verified"
        ? `You're at ${placeName}!`
        : status.kind === "far"
          ? `You're about ${distanceLabelFromMiles(status.miles)} from ${placeName}. Move closer and retry.`
          : "We couldn't get your location. Check location permissions and retry.";

  const failed = status.kind === "far" || status.kind === "no-location";

  return (
    <View style={styles.root}>
      <CheckinScaffold
        title="Verifying you're here"
        scroll={false}
        footer={
          <>
            <CheckinButton
              label="Continue"
              disabled={status.kind !== "verified"}
              onPress={() => router.push({ pathname: "/checkin/picture", params: { spaceId } })}
            />
            <CheckinButton
              label="Retry verification"
              variant="secondary"
              disabled={status.kind === "verifying"}
              onPress={verify}
            />
          </>
        }
      >
        <View style={styles.linkWrap}>
          <InfoLink label="How is my location used?" onPress={() => setShowInfo(true)} />
        </View>

        {/* Map + status fill the space under the title, centered vertically. */}
        <View style={styles.centered}>
          {/* The frame clips the map, so the cheering spark perches on this wrapper. */}
          <View style={styles.mapWrap}>
            <View style={styles.mapFrame}>
              {center ? (
                <PlacesMap center={center} markers={markers} onSelect={() => {}} style={styles.map} />
              ) : (
                <View style={styles.mapEmpty}>
                  <Text style={styles.mapEmptyText}>Map unavailable without your location</Text>
                </View>
              )}
            </View>
            {status.kind === "verified" ? <CheerMascot onOrigin={setBurstFrom} /> : null}
          </View>

          <View style={styles.statusWrap} accessibilityLiveRegion="polite">
            <ProgressBar step={progress} total={100} showLabel={false} />
            <View style={styles.statusRow}>
            {status.kind === "verified" ? (
              <Icon name="check" size={16} color={colors.success} />
            ) : null}
            <Text
              style={[
                styles.status,
                status.kind === "verified" && styles.statusOk,
                failed && styles.statusWarn,
              ]}
            >
              {message}
            </Text>
            </View>
            {failed ? (
              <Pressable
                hitSlop={12}
                onPress={() => router.push({ pathname: "/checkin/picture", params: { spaceId } })}
                accessibilityRole="button"
              >
                <Text style={styles.skip}>Skip verification (demo)</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <InfoModal
          visible={showInfo}
          title={LOCATION_INFO.title}
          rows={LOCATION_INFO.rows}
          onClose={() => setShowInfo(false)}
        />
      </CheckinScaffold>
      {/* Over everything, header and buttons included. */}
      {status.kind === "verified" && burstFrom ? <StarBurst from={burstFrom} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  linkWrap: { marginTop: -spacing.sm },
  centered: { flex: 1, justifyContent: "center", gap: spacing.lg, paddingBottom: spacing.lg },
  mapWrap: { flex: 1, maxHeight: 380 },
  mapFrame: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: checkinColors.accent,
    overflow: "hidden",
  },
  map: { flex: 1, borderBottomWidth: 0 },
  mapEmpty: {
    flex: 1,
    backgroundColor: checkinColors.avatarBg,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  mapEmptyText: { ...font.caption, textAlign: "center" },
  statusWrap: { gap: spacing.sm },
  status: { ...font.caption, color: checkinColors.textSubtle },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  statusOk: { color: colors.success, fontWeight: "600" },
  statusWarn: { color: colors.warning },
  skip: { ...font.small, textDecorationLine: "underline" },
});
