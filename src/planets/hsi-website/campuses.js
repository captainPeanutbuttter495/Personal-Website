// src/planets/hsi-website/campuses.js
// The National STEAM Innovation Network: CSUN, where the Hub is, and the 17
// partners on the map of hsiequityinnovationhub.org, with which of them the
// site lists as Regional Hubs and which as Program Collaborators.
import { CAMPUS_MIN_GAP } from "./tuning";
import { project } from "./usShape";

/* ============================================================
   🏫 THE NETWORK (EDIT THESE)
   kind: "regional" (Regional Hub) or "collaborator" (Program
   Collaborator). lat and lon are where the campus really is;
   lights that would stand on top of one another are nudged
   apart further down.
   ============================================================ */

const HUB_PLACE = {
  name: "Global HSI Equity Innovation Hub",
  short: "CSUN",
  city: "Northridge",
  state: "California",
  kind: "hub",
  lat: 34.241,
  lon: -118.5277,
};

const PARTNERS = [
  { name: "Houston City College", city: "Houston", state: "Texas", kind: "regional", lat: 29.7604, lon: -95.3698 },
  { name: "Miami Dade College", city: "Miami", state: "Florida", kind: "regional", lat: 25.7617, lon: -80.1918 },
  { name: "University of Illinois Chicago", city: "Chicago", state: "Illinois", kind: "regional", lat: 41.8708, lon: -87.6505 },

  { name: "Cal Poly Humboldt", city: "Arcata", state: "California", kind: "collaborator", lat: 40.8758, lon: -124.0786 },
  { name: "Chico State", city: "Chico", state: "California", kind: "collaborator", lat: 39.7297, lon: -121.8456 },
  { name: "San Francisco State University", city: "San Francisco", state: "California", kind: "collaborator", lat: 37.7219, lon: -122.4782 },
  { name: "San Jose State University", city: "San Jose", state: "California", kind: "collaborator", lat: 37.3352, lon: -121.8811 },
  { name: "Fresno State", city: "Fresno", state: "California", kind: "collaborator", lat: 36.8134, lon: -119.7483 },
  { name: "CSU Bakersfield", city: "Bakersfield", state: "California", kind: "collaborator", lat: 35.3503, lon: -119.104 },
  { name: "CSU Channel Islands", city: "Camarillo", state: "California", kind: "collaborator", lat: 34.1622, lon: -119.0435 },
  { name: "CSU Dominguez Hills", city: "Carson", state: "California", kind: "collaborator", lat: 33.864, lon: -118.2551 },
  { name: "CSU Long Beach", city: "Long Beach", state: "California", kind: "collaborator", lat: 33.7838, lon: -118.1141 },
  { name: "Long Beach City College", city: "Long Beach", state: "California", kind: "collaborator", lat: 33.8317, lon: -118.137 },
  { name: "Maricopa Community College", city: "Tempe", state: "Arizona", kind: "collaborator", lat: 33.4255, lon: -111.94 },
  { name: "Santa Fe Community College", city: "Santa Fe", state: "New Mexico", kind: "collaborator", lat: 35.601, lon: -105.999 },
  { name: "Harry S. Truman College", city: "Chicago", state: "Illinois", kind: "collaborator", lat: 41.9647, lon: -87.659 },
  { name: "Rutgers University - Newark", city: "Newark", state: "New Jersey", kind: "collaborator", lat: 40.7411, lon: -74.1745 },
];

export const KIND_LABELS = {
  hub: "Headquarters",
  regional: "Regional Hub",
  collaborator: "Program Collaborator",
};

/**
 * Nudges the lights apart until no two stand closer than CAMPUS_MIN_GAP,
 * each staying as near its true place as the others allow. The hub does not
 * move. Five of the campuses are within a few miles of one another around
 * Los Angeles, which on a map of the whole country is one dot.
 */
function spreadApart(hub, places) {
  const spots = places.map((place) => ({ ...place, homeX: place.x, homeZ: place.z }));
  const all = [{ ...hub, fixed: true }, ...spots];

  const PASSES = 240;
  for (let pass = 0; pass < PASSES; pass++) {
    // The room each light is given grows as the passes go by, so the lights
    // ease apart the way they already lie instead of being thrown clear.
    const room = CAMPUS_MIN_GAP * Math.min(1, (pass + 1) / (PASSES * 0.6));

    // A light drifts back toward where it belongs...
    for (const spot of spots) {
      spot.x += (spot.homeX - spot.x) * 0.04;
      spot.z += (spot.homeZ - spot.z) * 0.04;
    }
    // ...and is pushed off any it stands too close to.
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i];
        const b = all[j];
        let dx = b.x - a.x;
        let dz = b.z - a.z;
        let gap = Math.hypot(dx, dz);
        if (gap >= room) continue;
        if (gap < 1e-4) {
          // Two on the very same spot part along a line of their own.
          const angle = (i * 7 + j * 3) * 1.3;
          dx = Math.cos(angle);
          dz = Math.sin(angle);
          gap = 1;
        }
        const push = (room - gap) / gap;
        if (a.fixed) {
          b.x += dx * push;
          b.z += dz * push;
        } else {
          a.x -= dx * push * 0.5;
          a.z -= dz * push * 0.5;
          b.x += dx * push * 0.5;
          b.z += dz * push * 0.5;
        }
      }
    }
  }

  return spots.map(({ homeX, homeZ, ...spot }) => ({
    ...spot,
    home: { x: homeX, z: homeZ }, // where the campus really is
  }));
}

/** CSUN: where it is in the scene. */
export const HUB = { ...HUB_PLACE, ...project(HUB_PLACE.lon, HUB_PLACE.lat) };

/** The 17 partners, each with its place in the scene (x, z). */
export const CAMPUSES = spreadApart(
  HUB,
  PARTNERS.map((place) => ({ ...place, ...project(place.lon, place.lat) })),
);

/** Every institution of the network, the hub among them. */
export const NETWORK_SIZE = CAMPUSES.length + 1;
