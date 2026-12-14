// src/planets/coaching-dashboard/stations.js
// The data path: the stations a reading passes on its way from the athlete
// to a coach's note, and the links between them. Where each one hovers is in
// tuning.js (STATION_SPOTS); "wearables" is the athlete.

/* ============================================================
   🛰️ STATIONS (EDIT THESE)
   name - shown under the station and in its tag
   kind - the small word over the name in the tag
   line - what it does, in a sentence or two
   tech - what it is built with
   planned - true for a part that is not connected yet: its
             links are dashed and no reading travels them
   ============================================================ */

export const STATIONS = [
  {
    id: "wearables",
    name: "Wearables",
    kind: "On the athlete",
    line: "A Hexoskin sensor shirt, a watch or a WHOOP band takes heart rate, breathing, sleep and movement.",
    tech: "Hexoskin · Health Connect · WHOOP",
  },
  {
    id: "phone",
    name: "Phone apps",
    kind: "Collects",
    line: "The Smart-Textile app and the Middleman app gather each day's readings on the athlete's phone.",
    tech: "React Native · Expo",
  },
  {
    id: "store",
    name: "Daily stats",
    kind: "Stores",
    line: "One Firestore document per athlete per day: steps, sleep stages, heart rate and workouts.",
    tech: "Cloud Firestore",
  },
  {
    id: "dashboard",
    name: "Coaching Dashboard",
    kind: "Shows",
    line: "Coaches see their athletes' charts here. Its API checks who is asking, and that there is enough data for a note.",
    tech: "React · Express",
  },
  {
    id: "claude",
    name: "Claude",
    kind: "Writes",
    line: "Reads a week of daily stats and writes the coach a short note, with a number behind every claim.",
    tech: "Anthropic API",
  },
  {
    id: "boracle",
    name: "Boracle",
    kind: "Planned",
    line: "The research center's open platform for wearable data. The dashboard can be switched over to read from it; that link is not live yet.",
    tech: "Spring Boot · PostgreSQL",
    planned: true,
  },
];

// The links, in the order a reading takes the first four.
export const LINKS = [
  { from: "wearables", to: "phone" },
  { from: "phone", to: "store" },
  { from: "store", to: "dashboard" },
  { from: "dashboard", to: "claude" },
  { from: "phone", to: "boracle", planned: true },
  { from: "boracle", to: "dashboard", planned: true },
];

export const LINK = {
  wearablesPhone: 0,
  phoneStore: 1,
  storeDashboard: 2,
  dashboardClaude: 3,
};

export function stationById(id) {
  return STATIONS.find((station) => station.id === id) ?? null;
}

/** The link a reading leaves a station by, or -1 if it goes no further. */
export function linkOnwardFrom(id) {
  return LINKS.findIndex((link) => link.from === id && !link.planned);
}
