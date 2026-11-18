import { SvgXml } from "react-native-svg";
import {
  SPARK_LOGO_SVG,
  SPARK_MARK_SVG,
  LOGO_RATIO,
  MARK_RATIO,
} from "./logoAssets";

/** The official "spark" wordmark (royal letters, sky→mint sparkle). */
export function Logo({ width = 150 }: { width?: number }) {
  return <SvgXml xml={SPARK_LOGO_SVG} width={width} height={width * LOGO_RATIO} />;
}

/** The sparkle mark with its happy face — used on splash/loading moments. */
export function SparkMark({ size = 96 }: { size?: number }) {
  return <SvgXml xml={SPARK_MARK_SVG} width={size} height={size * MARK_RATIO} />;
}
