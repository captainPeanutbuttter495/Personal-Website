// src/planets/pokeshop/roster.js
// Who lives in the meadow. Every creature here is this site's own: drawn
// from scratch in sprites/, and named here. Rename one by changing its
// `name`; that is the word shown over it when it jumps out of the grass.
import { cragstag } from "./sprites/cragstag";
import { duskmane } from "./sprites/duskmane";
import { glowmoth } from "./sprites/glowmoth";
import { auricrane, moonowl, stormpetrel } from "./sprites/greatBirds";
import { hopwick } from "./sprites/hopwick";
import { mossback } from "./sprites/mossback";
import { pebblit } from "./sprites/pebblit";
import { rimehorn } from "./sprites/rimehorn";
import { flitwing, reedtail } from "./sprites/smallBirds";
import { thistlekid } from "./sprites/thistlekid";

/* ============================================================
   🐾 IN THE TALL GRASS (EDIT THESE)
     count  - how many of them live in the meadow
     rarity - how likely one is to be what jumps out of a patch
              that is clicked, against 1 for a common one
     speed  - against 1 for the usual
     hop    - how high it hops as it runs, in world units
     flying - true for one that hovers over the grass instead
   ============================================================ */

export const GRASS_CREATURES = [
  { name: "Hopwick", sprite: hopwick, count: 2, rarity: 1, speed: 1.15, hop: 1.1 },
  { name: "Mossback", sprite: mossback, count: 2, rarity: 1, speed: 0.8, hop: 0.45 },
  { name: "Pebblit", sprite: pebblit, count: 2, rarity: 0.8, speed: 0.9, hop: 0.3 },
  { name: "Thistlekid", sprite: thistlekid, count: 1, rarity: 0.5, speed: 1, hop: 0.8 },
  { name: "Glowmoth", sprite: glowmoth, count: 1, rarity: 0.15, speed: 0.9, hop: 0, flying: true },
];

/* ============================================================
   🦌 ON THE RIDGE (EDIT THESE)
     z     - how far back on the ledge it walks (-33 is the front
             edge, -41 the foot of the wall)
     start - where along the ledge it begins
   ============================================================ */

export const RIDGE_BEASTS = [
  { name: "Cragstag", sprite: cragstag, z: -35, start: -18, speed: 1 },
  { name: "Duskmane", sprite: duskmane, z: -38, start: 4, speed: 0.75 },
  { name: "Rimehorn", sprite: rimehorn, z: -36.5, start: 22, speed: 0.9 },
];

/* ============================================================
   🐦 THE FLOCKS (EDIT THESE)
     home   - the middle of the air they keep to, [x, z]
     radius - how wide they circle
     height - how high
   ============================================================ */

export const FLOCKS = [
  { name: "Flitwing", sprite: flitwing, count: 9, home: [-12, 8], radius: 20, height: 13 },
  { name: "Reedtail", sprite: reedtail, count: 7, home: [16, -2], radius: 24, height: 17 },
];

/* ============================================================
   🦅 THE GREAT BIRDS (EDIT THESE)
     centre - the middle of its circle, [x, y, z]
     radius - how wide the circle is
     rise   - how far it climbs and dips on the way round
     period - seconds once round; negative goes the other way
   ============================================================ */

export const GREAT_BIRDS = [
  { name: "Moonowl", sprite: moonowl, centre: [-8, 26, -18], radius: 34, rise: 3, period: 46 },
  { name: "Auricrane", sprite: auricrane, centre: [10, 30, -26], radius: 44, rise: 4, period: -58 },
  { name: "Stormpetrel", sprite: stormpetrel, centre: [0, 22, -10], radius: 26, rise: 2.5, period: 37 },
];
