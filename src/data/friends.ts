import { colors } from "../theme";
import { getPeopleHere } from "./people";
import { INTERESTS } from "./interests";
import type { Preferences } from "../state/AppStore";

export type Friend = {
  id: string;
  name: string;
  color: string;
  photoUri?: string;
  username?: string;
  interests?: string[];
  preferences?: Preferences;
};

const demoProfiles = [
  { name: "Rebecca A.", username: "rebecca_a", preferences: { environment: 0, activity: 1, social: 2 } },
  { name: "Angela Y.", username: "angela_y", preferences: { environment: 2, activity: 2, social: 1 } },
  { name: "Meredith N.", username: "meredith_n", preferences: { environment: 1, activity: 0, social: 1 } },
];
const palette = [colors.tagBlueBg, colors.primaryTintBorder, colors.sky];
const demoPortraits = [44, 47, 68];

export const FRIENDS: Friend[] = getPeopleHere("calendar-friends", demoProfiles.length).map(
  ({ id, interest }, index) => ({
    id, ...demoProfiles[index], color: palette[index],
    photoUri: `https://randomuser.me/api/portraits/thumb/women/${demoPortraits[index]}.jpg`,
    interests: INTERESTS.filter(({ label }) => label === interest).map(({ id }) => id),
  })
);

export const SELF = "self";
export const SOLO_GROUP = "solo";

export const FRIEND_DIRECTORY: Friend[] = getPeopleHere("friend-directory", 24).map(
  ({ id, name, color }) => ({ id, name, color })
);

export const INCOMING_FRIEND_REQUESTS = FRIEND_DIRECTORY.slice(0, 2);
