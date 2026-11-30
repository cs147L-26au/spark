import { colors } from "../theme";
import { getPeopleHere } from "./people";

export type Friend = { id: string; name: string; color: string; photoUri?: string };

const names = ["Rebecca A.", "Andrea Y.", "Meredith N."];
const palette = [colors.tagBlueBg, colors.primaryTintBorder, colors.sky];
const demoPortraits = [44, 47, 68];

export const FRIENDS: Friend[] = getPeopleHere("calendar-friends", names.length).map(
  ({ id }, index) => ({
    id, name: names[index], color: palette[index],
    photoUri: `https://randomuser.me/api/portraits/thumb/women/${demoPortraits[index]}.jpg`,
  })
);

export const SELF = "self";
export const SOLO_GROUP = "solo";
