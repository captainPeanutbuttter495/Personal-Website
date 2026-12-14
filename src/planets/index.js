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
//   sections - the page's sections, [{ id, label }]; each one is a moon of the
//              planet in the galaxy (omit for a planet with no moons)
//   look  - how the galaxy draws the planet: "black-hole", "matrix" (a ball
//           of code glyphs), "sakura" (a ball of cherry blossom petals),
//           "kaleidoscope" (a ball of mirrored, ever-changing colour),
//           "ocean" (a world of water under drifting cloud), "pixel-world"
//           (a ball of square pixels: a 16-bit map wrapped round it),
//           "network" (a dark ball wrapped in a web of linked lights),
//           "pulse" (a volleyball that beats like a heart, with a heartbeat
//           trace for a ring), "half-built" (a world part plated and part
//           bare frame, with welding sparks along the edge between), or
//           omit for the usual ball of particles

import { SECTIONS as SMART_TEXTILE_SECTIONS } from "./smart-textile/sections";
import { SECTIONS as COACHING_DASHBOARD_SECTIONS } from "./coaching-dashboard/sections";
import { SECTIONS as HSI_WEBSITE_SECTIONS } from "./hsi-website/sections";
import { SECTIONS as CHALLENGE_PLATFORM_SECTIONS } from "./challenge-platform/sections";
import { SECTIONS as POKESHOP_SECTIONS } from "./pokeshop/sections";
import { SECTIONS as COMP484_SECTIONS } from "./comp-484/sections";
import { SECTIONS as COMP584_SECTIONS } from "./comp-584/sections";
import { SECTIONS as COMP467_SECTIONS } from "./comp-467/sections";

export const PLANETS = [
  {
    route: "AboutMe",
    label: "About Me",
    color: "#60A5FA",
    ring: "center",
    look: "ocean", // its page is the home world: a sea under drifting cloud
    // No sections here on purpose: they would be moons, and this planet's
    // orbit is kept for the satellite. Its page lists its own.
    load: () => import("./about-me/page"),
  },

  // Inner ring: research and work projects
  {
    route: "SmartTextile",
    label: "Smart-Textile App",
    color: "#FFB7C5",
    ring: "projects",
    look: "sakura", // its page is a sakura garden: a ball of petals
    sections: SMART_TEXTILE_SECTIONS,
    load: () => import("./smart-textile/page"),
  },
  {
    route: "CoachingDashboard",
    label: "Coaching Dashboard",
    color: "#2DD4BF", // the dashboard's own teal
    ring: "projects",
    look: "pulse", // its page is a court where vitals are read: a ball with a pulse
    sections: COACHING_DASHBOARD_SECTIONS,
    load: () => import("./coaching-dashboard/page"),
  },
  {
    route: "HSIWebsite",
    label: "HSI Equity Innovation Hub Website",
    color: "#BD3547", // the Hub's cherry red
    ring: "projects",
    look: "network", // its page is the Hub's national network: a web of lights
    sections: HSI_WEBSITE_SECTIONS,
    load: () => import("./hsi-website/page"),
  },
  {
    route: "ChallengePlatform",
    label: "Challenge Platform",
    color: "#FBBF24",
    ring: "projects",
    look: "half-built", // its page is a shipyard: a world still being plated
    sections: CHALLENGE_PLATFORM_SECTIONS,
    load: () => import("./challenge-platform/page"),
  },
  {
    route: "PokeShop",
    label: "PokeShop",
    color: "#F97316",
    ring: "projects",
    look: "pixel-world", // its page is a 16-bit meadow: a ball of square pixels
    sections: POKESHOP_SECTIONS,
    load: () => import("./pokeshop/page"),
  },

  // Outer ring: coursework
  {
    route: "COMP484",
    label: "COMP 484: Web Engineering",
    color: "#FF4FD8",
    ring: "courses",
    look: "kaleidoscope", // its page is an acid trip: a ball of mirrored colour
    sections: COMP484_SECTIONS,
    load: () => import("./comp-484/page"),
  },
  {
    route: "COMP584",
    label: "COMP 584: Advanced Web Engineering",
    color: "#A78BFA",
    ring: "courses",
    look: "black-hole", // its page is Minecraft's End, under a black hole
    sections: COMP584_SECTIONS,
    load: () => import("./comp-584/page"),
  },
  {
    route: "COMP467",
    label: "COMP 467: Multimedia System Design",
    color: "#00FF41",
    ring: "courses",
    look: "matrix", // its page is the Matrix: a ball of falling code
    sections: COMP467_SECTIONS,
    load: () => import("./comp-467/page"),
  },
];

export function planetsInRing(ring) {
  return PLANETS.filter((planet) => planet.ring === ring);
}
