import { colors } from "../theme";
import { getPeopleHere } from "./people";

export type Friend = { id: string; name: string; color: string };

const names = ["Rebecca A.", "Andrea Y.", "Meredith N."];
const palette = [colors.spark, colors.primaryTintBorder, colors.success];

export const FRIENDS: Friend[] = getPeopleHere("calendar-friends", names.length).map(
  ({ id }, index) => ({ id, name: names[index], color: palette[index] })
);

export const SELF = "self";
export const SOLO_GROUP = "solo";
