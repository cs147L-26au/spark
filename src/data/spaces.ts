export type SpaceTagTone = "blue" | "yellow" | "green";

export type SpaceTag = {
  label: string;
  tone: SpaceTagTone;
};

export type Space = {
  id: string;
  name: string;
  type: string;
  distance: string;
  hours: string;
  /** Soft background color used for the hero/placeholder image. */
  heroColor: string;
  emoji: string;
  /** Real photo URL (from Google Places); falls back to emoji + heroColor. */
  photoUrl?: string;
  tags: SpaceTag[];
  description: string;
  checkins: number;
  /** Event cost: "Free", or "$" to "$$$" for paid events. */
  price?: string;
  /** Star rating out of 5. Real places only; mock ratings come from `getSpaceAttributes`. */
  rating?: number;
  /** Geo coordinates (from Google Places) for map markers. */
  lat?: number;
  lng?: number;
};

export const SPACES: Space[] = [
  {
    id: "cafe-abc",
    name: "Cafe ABC",
    type: "Cafe",
    distance: "0.3 miles away",
    hours: "Open until 10 PM",
    heroColor: "#C9D6FF",
    emoji: "☕️",
    tags: [
      { label: "Cozy", tone: "yellow" },
      { label: "Free Wi-Fi", tone: "blue" },
      { label: "Pet friendly", tone: "green" },
    ],
    description:
      "A warm neighborhood cafe with mismatched armchairs and strong espresso. A relaxed spot where regulars linger with a book or a laptop.",
    checkins: 7,
  },
  {
    id: "library-xyz",
    name: "Library XYZ",
    type: "Library",
    distance: "2 miles away",
    hours: "Open until 9 PM",
    heroColor: "#AEC2FF",
    emoji: "📚",
    tags: [
      { label: "Quiet", tone: "yellow" },
      { label: "Wheelchair accessible", tone: "blue" },
      { label: "Assistive listening", tone: "green" },
    ],
    description:
      "A bright reading room with long shared tables, outlets at every seat, and soft natural light. Good for focused studying with other people around.",
    checkins: 4,
  },
  {
    id: "green-park-hub",
    name: "Green Park Hub",
    type: "Park",
    distance: "1.1 miles away",
    hours: "Open until dusk",
    heroColor: "#BFE6C8",
    emoji: "🌳",
    tags: [
      { label: "Outdoors", tone: "green" },
      { label: "Dog friendly", tone: "blue" },
      { label: "Picnic tables", tone: "yellow" },
    ],
    description:
      "An open green space with shaded benches and a small amphitheater. Weekend pickup games and casual meetups happen here all the time.",
    checkins: 12,
  },
  {
    id: "maker-loft",
    name: "Maker Loft",
    type: "Studio",
    distance: "0.8 miles away",
    hours: "Open until 11 PM",
    heroColor: "#E7CDFB",
    emoji: "🛠️",
    tags: [
      { label: "Creative", tone: "yellow" },
      { label: "Tools provided", tone: "blue" },
      { label: "Social", tone: "green" },
    ],
    description:
      "A shared studio for tinkering, crafts, and side projects. Communal workbenches make it easy to strike up a conversation over what you're building.",
    checkins: 9,
  },
];

export const getSpace = (id: string): Space | undefined =>
  SPACES.find((s) => s.id === id);
