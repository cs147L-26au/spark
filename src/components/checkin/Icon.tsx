import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "../../theme";
import { Icon as AppIcon, type IconName as AppIconName } from "../Icon";

export type IconName =
  | "info"
  | "close"
  | "pin"
  | "users"
  | "settings"
  | "hidden"
  | "camera"
  | "chevronDown"
  | "chevronUp"
  | "check"
  | "chevronLeft"
  | "chevronRight"
  | "sparkle";

const FIGMA_NAME: Partial<Record<IconName, AppIconName>> = {
  info: "info",
  close: "close",
  pin: "map-pin",
  users: "friends",
  settings: "settings",
  chevronDown: "chevron-down",
  chevronUp: "chevron-up",
  check: "check",
  chevronLeft: "chevron-left",
  chevronRight: "chevron-right",
  sparkle: "sparkle",
};

/** Small stroke icons: Figma set where available, else drawn with react-native-svg. */
export function Icon({
  name,
  size = 20,
  color = colors.text,
  strokeWidth = 1.8,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  // Use the Figma icon set wherever it has a matching icon.
  const figma = FIGMA_NAME[name];
  if (figma) return <AppIcon name={figma} size={size} color={color} />;

  const p = {
    stroke: color,
    strokeWidth,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "info" && (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M12 11v5" {...p} />
          <Circle cx={12} cy={7.8} r={0.6} fill={color} stroke={color} strokeWidth={0.8} />
        </>
      )}
      {name === "close" && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {name === "pin" && (
        <>
          <Path d="M12 21s-6.5-6-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21z" {...p} />
          <Circle cx={12} cy={9.8} r={2.4} {...p} />
        </>
      )}
      {name === "users" && (
        <>
          <Circle cx={9} cy={8.5} r={3.3} {...p} />
          <Path d="M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" {...p} />
          <Path d="M15.5 5.4a3.3 3.3 0 0 1 0 6.3M17.6 14.3c2 .7 3.4 2.6 3.4 5.2" {...p} />
        </>
      )}
      {name === "settings" && (
        <>
          <Circle cx={12} cy={12} r={3} {...p} />
          <Path
            d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"
            {...p}
          />
        </>
      )}
      {name === "hidden" && (
        <>
          <Path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" {...p} />
          <Circle cx={12} cy={12} r={2.8} {...p} />
          <Path d="M4 20L20 4" {...p} />
        </>
      )}
      {name === "camera" && (
        <>
          <Path d="M3.5 8.5h3.2l1.8-2.5h7l1.8 2.5h3.2v10h-17z" {...p} />
          <Circle cx={12} cy={13.2} r={3.3} {...p} />
        </>
      )}
      {name === "chevronDown" && <Path d="M6 9.5l6 6 6-6" {...p} />}
      {name === "chevronUp" && <Path d="M6 14.5l6-6 6 6" {...p} />}
      {name === "check" && <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} />}
    </Svg>
  );
}
