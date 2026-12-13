// src/planets/index.js
// The planet registry: the one place that lists every planet.
// The galaxy draws its rings from it and App.jsx builds its routes from it.
//
// To add a planet: create src/planets/<name>/ (page.jsx, content.js, scene)
// and add one entry here.
//
//   route - last URL segment that opens the page (omit for external planets)
//   ring  - "center" | "projects" (inner ring) | "courses" (outer ring)
//   load  - lazy import of the page, so each planet is its own chunk
//   url   - external site opened in a new tab instead of a page

export const PLANETS = [
  {
    route: "AboutMe",
    label: "About Me",
    color: "#60A5FA",
    ring: "center",
    load: () => import("./about-me/AboutMePage"),
  },

  // Inner ring: research and work projects
  {
    route: "SmartTextile",
    label: "Smart-Textile App",
    color: "#FFB7C5",
    ring: "projects",
    load: () => import("./smart-textile/page"),
  },
  {
    route: "CoachingDashboard",
    label: "Coaching Dashboard",
    color: "#38BDF8",
    ring: "projects",
    load: () => import("./coaching-dashboard/page"),
  },
  {
    route: "HSIWebsite",
    label: "HSI Equity Innovation Hub Website",
    color: "#34D399",
    ring: "projects",
    load: () => import("./hsi-website/page"),
  },
  {
    route: "ChallengePlatform",
    label: "Challenge Platform",
    color: "#FBBF24",
    ring: "projects",
    load: () => import("./challenge-platform/page"),
  },
  {
    label: "Pokemon TCG Shop",
    color: "#F97316",
    ring: "projects",
    url: "https://chrillspoketcg.click/",
  },

  // Outer ring: coursework
  {
    route: "COMP484",
    label: "COMP 484: Web Engineering",
    color: "#22D3EE",
    ring: "courses",
    load: () => import("./comp-484/page"),
  },
  {
    route: "COMP584",
    label: "COMP 584: Advanced Web Engineering",
    color: "#A78BFA",
    ring: "courses",
    load: () => import("./comp-584/page"),
  },
  {
    route: "COMP467",
    label: "COMP 467: Multimedia System Design",
    color: "#F472B6",
    ring: "courses",
    load: () => import("./comp-467/page"),
  },
];

export function planetsInRing(ring) {
  return PLANETS.filter((planet) => planet.ring === ring);
}
