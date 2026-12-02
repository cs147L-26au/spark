import { SvgXml } from "react-native-svg";
import { ICON_XML, type IconName } from "./iconXml";
import { colors, iconColors } from "../theme";

export type { IconName };

const DEFAULT = iconColors.default;

/**
 * Filled ("active") version of a line icon: closed shapes get filled with the
 * icon color. Inner detail lines that would vanish on the fill are redrawn in
 * white (e.g. the calendar's header bar).
 */
function toFilled(name: IconName, xml: string): string {
  if (name === "calendar") {
    // Body filled; rings stay in the icon color; header line cut out in white.
    return xml
      .replace(
        /(<path id="Vector" [^>]*?)stroke="#141414"\/>/,
        `$1stroke="${DEFAULT}" fill="${DEFAULT}"/>`
      )
      .replace(
        /<path id="Vector_2" d="M16 2V6M8 2V6M3 10H21" ([^>]*?)stroke="#141414"\/>/,
        `<path d="M16 2V6M8 2V6" $1stroke="${DEFAULT}"/><path d="M3 10H21" $1stroke="${colors.textOnPrimary}"/>`
      );
  }
  return xml.split(`stroke="${DEFAULT}"`).join(`stroke="${DEFAULT}" fill="${DEFAULT}"`);
}

/**
 * A Spark icon from the Figma icon set (24px line icons). The icons ship with
 * the icon/default stroke; `color` overrides it per instance, as Figma intends.
 * `filled` draws the solid version, used for active/selected states.
 */
export function Icon({
  name,
  size = 24,
  color,
  filled = false,
}: {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
}) {
  let xml: string = ICON_XML[name];
  if (filled) xml = toFilled(name, xml);
  if (color && color !== DEFAULT) {
    xml = xml.split(DEFAULT).join(color);
  }
  return <SvgXml xml={xml} width={size} height={size} />;
}
