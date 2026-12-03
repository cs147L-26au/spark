import { useRef, useState } from "react";
import type { LayoutChangeEvent } from "react-native";
import { ActivityIndicator, Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import { CheckinButton } from "../../components/checkin/CheckinButton";
import { CheckinScaffold, InfoLink } from "../../components/checkin/CheckinScaffold";
import { Icon } from "../../components/checkin/Icon";
import { CheerMascot, StarBurst, type BurstOrigin } from "../../components/checkin/CheerBurst";
import { InfoModal, PICTURE_INFO } from "../../components/checkin/InfoModal";
import { useCheckinParams } from "../../components/checkin/useCheckinSpace";
import { checkinColors, colors, font, radius, spacing } from "../../theme";

type Shot = "idle" | "capturing" | "taken";

/**
 * Step 4 — selfie verification with the front camera (expo-camera ships in Expo Go).
 * The photo stays in memory for this session only; nothing is uploaded.
 */
export default function CheckinPictureScreen() {
  const router = useRouter();
  const { spaceId } = useCheckinParams();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [shot, setShot] = useState<Shot>("idle");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  // Where the cheering spark sits, so the stars are thrown from it.
  const [burstFrom, setBurstFrom] = useState<BurstOrigin | null>(null);
  const [frameW, setFrameW] = useState(0);
  const onFrameLayout = (e: LayoutChangeEvent) => setFrameW(e.nativeEvent.layout.width);
  // Capsule: round the ends fully, whatever height the frame ends up filling.
  const frameShape = { borderRadius: frameW > 0 ? frameW / 2 : radius.xl };

  const capture = async () => {
    if (!cameraRef.current || !ready) return;
    setError(null);
    setShot("capturing");
    try {
      const pic = await cameraRef.current.takePictureAsync({ quality: 0.6, skipProcessing: true });
      setPhotoUri(pic.uri);
      setShot("taken");
    } catch {
      setError("Couldn't take the picture. Try again.");
      setShot("idle");
    }
  };

  const retake = () => {
    setBurstFrom(null);
    setPhotoUri(null);
    setReady(false);
    setShot("idle");
  };

  const granted = permission?.granted ?? false;

  const renderFrame = () => {
    if (shot === "taken" && photoUri) {
      return (
        <Image
          source={{ uri: photoUri }}
          style={[styles.frame, frameShape, styles.photo]}
          accessibilityLabel="Your check-in selfie"
        />
      );
    }
    if (!permission) {
      return (
        <View style={[styles.frame, frameShape, styles.center]}>
          <ActivityIndicator color={checkinColors.primary} />
        </View>
      );
    }
    if (!granted) {
      return (
        <View style={[styles.frame, frameShape, styles.center]}>
          <Icon name="camera" size={32} color={checkinColors.textSubtle} />
          <Text style={styles.hint}>
            {permission.canAskAgain
              ? "Spark needs your camera to take a quick check-in selfie."
              : "Camera access is off. Turn it on in Settings to take your selfie."}
          </Text>
        </View>
      );
    }
    return (
      <View style={[styles.frame, frameShape]}>
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="front"
          mirror
          onCameraReady={() => setReady(true)}
          onMountError={() => setError("The camera couldn't start. Try again.")}
        />
        {!ready || shot === "capturing" ? (
          <View style={[StyleSheet.absoluteFill, styles.center]}>
            <ActivityIndicator color={checkinColors.textOnPrimary} />
          </View>
        ) : null}
      </View>
    );
  };

  const footer =
    shot === "taken" ? (
      <>
        <CheckinButton
          label="Continue"
          onPress={() => router.replace({ pathname: "/checkin/success", params: { spaceId } })}
        />
        <CheckinButton label="Retake picture" variant="secondary" onPress={retake} />
      </>
    ) : permission && !granted ? (
      permission.canAskAgain ? (
        <CheckinButton label="Allow camera" onPress={requestPermission} />
      ) : (
        <CheckinButton label="Open Settings" onPress={() => Linking.openSettings()} />
      )
    ) : undefined;

  return (
    <View style={styles.root}>
      <CheckinScaffold title="Verifying you're here" footer={footer} scroll={false}>
        <View style={styles.linkWrap}>
          <InfoLink label="How is my picture used?" onPress={() => setShowInfo(true)} />
        </View>

        <View style={styles.frameWrap} onLayout={onFrameLayout}>
          {renderFrame()}
          {shot === "taken" ? <CheerMascot onOrigin={setBurstFrom} /> : null}
        </View>

        {shot === "taken" ? (
          <View style={styles.doneRow} accessibilityLiveRegion="polite">
            <Icon name="check" size={18} color={colors.success} />
            <Text style={styles.done}>Picture successfully taken!</Text>
          </View>
        ) : granted ? (
          <>
            <Text style={styles.hint}>Center your face in the frame</Text>
            <Pressable
              onPress={capture}
              disabled={!ready || shot === "capturing"}
              hitSlop={12}
              style={({ pressed }) => [
                styles.shutter,
                (!ready || shot === "capturing") && styles.disabled,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Take selfie"
              accessibilityState={{ disabled: !ready || shot === "capturing" }}
            >
              <Icon name="camera" size={26} color={checkinColors.textOnPrimary} />
            </Pressable>
          </>
        ) : null}

        {error ? (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}

        <InfoModal
          visible={showInfo}
          title={PICTURE_INFO.title}
          rows={PICTURE_INFO.rows}
          onClose={() => setShowInfo(false)}
        />
      </CheckinScaffold>
      {/* Over everything, header and buttons included. */}
      {shot === "taken" && burstFrom ? <StarBurst from={burstFrom} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  linkWrap: { marginTop: -spacing.sm },
  // Fills whatever height is left between the info link and the shutter/footer.
  frameWrap: { flex: 1, minHeight: 240 },
  frame: {
    flex: 1,
    borderWidth: 6,
    borderColor: checkinColors.accent,
    backgroundColor: checkinColors.subtle,
    overflow: "hidden",
  },
  photo: { resizeMode: "cover" },
  center: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.xl,
  },
  hint: { ...font.caption, color: checkinColors.textSubtle, textAlign: "center" },
  shutter: {
    alignSelf: "center",
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: checkinColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  done: { ...font.label, color: colors.success, textAlign: "center" },
  doneRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  error: { ...font.caption, color: colors.warning, textAlign: "center" },
});
