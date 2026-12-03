import { useState } from "react";
import { useRouter } from "expo-router";
import { CheckinButton } from "./CheckinButton";
import { ConfirmModal } from "./InfoModal";
import { tapLight } from "../haptics";
import { useApp } from "../../state/AppStore";

/**
 * "I'm done here" exit for the check-in flow. Asks first, then checks you out of
 * the space (you leave the checked-in list, and other phones stop seeing you)
 * and closes the whole check-in flow and space page, back to the tabs.
 */
export function CheckOutButton({ spaceId, spaceName }: { spaceId: string; spaceName?: string }) {
  const router = useRouter();
  const { isCheckedIn, toggleCheckIn } = useApp();
  const [confirming, setConfirming] = useState(false);

  const checkOut = () => {
    setConfirming(false);
    tapLight();
    // toggleCheckIn flips the flag, so only call it while still checked in.
    if (isCheckedIn(spaceId)) toggleCheckIn(spaceId);
    router.dismissTo("/(tabs)");
  };

  return (
    <>
      <CheckinButton
        label="I'm done here, check me out"
        variant="secondary"
        onPress={() => setConfirming(true)}
      />
      <ConfirmModal
        visible={confirming}
        title={`Check out of ${spaceName ?? "this space"}?`}
        body="You'll leave the checked-in list. Others won't see you here anymore."
        cancelLabel="Stay"
        confirmLabel="Yes, check out"
        onCancel={() => setConfirming(false)}
        onConfirm={checkOut}
      />
    </>
  );
}
