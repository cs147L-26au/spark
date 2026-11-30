import { SvgXml } from "react-native-svg";
import { ICON_XML, type IconName } from "./iconXml";
import { iconColors } from "../theme";

export type { IconName };

/**
 * A Spark icon from the Figma icon set (24px line icons). The icons ship with
 * the icon/default stroke; `color` overrides it per instance, as Figma intends.
 */
export function Icon({
  name,
  size = 24,
  color,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  let xml: string = ICON_XML[name];
  if (color && color !== iconColors.default) {
    xml = xml.split(iconColors.default).join(color);
  }
  return <SvgXml xml={xml} width={size} height={size} />;
}
