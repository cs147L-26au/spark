export type Interest = {
  id: string;
  label: string;
  icon: string; // emoji keeps us dependency-free in Expo Go
};

export const INTERESTS: Interest[] = [
  { id: "hiking", label: "Hiking", icon: "🥾" },
  { id: "basketball", label: "Basketball", icon: "🏀" },
  { id: "cooking", label: "Cooking", icon: "🍳" },
  { id: "live-music", label: "Live music", icon: "🎵" },
  { id: "reading", label: "Reading", icon: "📖" },
  { id: "cafes", label: "Cafes", icon: "☕️" },
  { id: "art", label: "Art", icon: "🎨" },
  { id: "gaming", label: "Gaming", icon: "🎮" },
  { id: "yoga", label: "Yoga", icon: "🧘" },
  { id: "running", label: "Running", icon: "🏃" },
  { id: "movies", label: "Movies", icon: "🎬" },
  { id: "photography", label: "Photography", icon: "📷" },
  { id: "board-games", label: "Board games", icon: "🎲" },
  { id: "climbing", label: "Climbing", icon: "🧗" },
  { id: "writing", label: "Writing", icon: "✍️" },
  { id: "dancing", label: "Dancing", icon: "💃" },
  { id: "cycling", label: "Cycling", icon: "🚴" },
  { id: "foodie", label: "Foodie", icon: "🍜" },
  { id: "fashion", label: "Fashion", icon: "👗" },
  { id: "tech", label: "Technology", icon: "💻" },
  { id: "nature", label: "Nature", icon: "🌲" },
  { id: "dogs", label: "Dogs", icon: "🐶" },
  { id: "fitness", label: "Fitness", icon: "🏋️" },
  { id: "travel", label: "Travel", icon: "✈️" },
  { id: "chess", label: "Chess", icon: "♟️" },
  { id: "baking", label: "Baking", icon: "🧁" },
  { id: "crafts", label: "Crafts", icon: "🧶" },
  { id: "podcasts", label: "Podcasts", icon: "🎙️" },
  { id: "soccer", label: "Soccer", icon: "⚽️" },
  { id: "volunteering", label: "Volunteering", icon: "🤝" },
];
