import { Pressable } from "react-native";
import { SvgXml } from "react-native-svg";
import { ICON_XML } from "./iconXml";

/**
 * Binary on/off switch from the Figma "Toggle" component: 52×32 track.
 * Off: grey track + thumb. On: white track, primary-blue outline + thumb.
 */
export function Toggle({
  value,
  onValueChange,
  accessibilityLabel,
}: {
  value: boolean;
  onValueChange: (next: boolean) => void;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      hitSlop={12}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
    >
      <SvgXml xml={value ? ICON_XML["toggle-on"] : ICON_XML["toggle-off"]} width={52} height={32} />
    </Pressable>
  );
}
