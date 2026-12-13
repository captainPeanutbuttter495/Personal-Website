// src/planets/pokeshop/tiles.js
// The ground's tiles, painted pixel by pixel in code: 16 by 16 each, stacked
// one above the other in a single texture in the order of KIND
// (terrainShape.js). Every tile is made from a seed, so it comes out the same
// on each visit.
import * as THREE from "three";

import { seededRandom } from "../../shared/seededRandom";
import { paintPixels, pick } from "../../shared/pixelArt";
import { KIND, KINDS } from "./terrainShape";

const SIZE = 16;

// Each kind's pixel, from a random number and where it is in the tile.
const PAINTERS = {
  [KIND.GRASS]: (roll, x, y) => {
    // A few lighter blades, two pixels tall.
    if ((x * 7 + y * 3) % 23 === 0 || (x * 7 + (y + 1) * 3) % 23 === 0) {
      return [126, 196, 112];
    }
    return pick(roll, [
      [0.2, [58, 128, 74]],
      [0.72, [72, 148, 84]],
      [1.5, [86, 166, 94]],
    ]);
  },
  [KIND.UNDERGROWTH]: (roll) =>
    pick(roll, [
      [0.3, [30, 84, 58]],
      [0.8, [40, 100, 64]],
      [1.5, [52, 118, 72]],
    ]),
  [KIND.PATH]: (roll, x, y) => {
    if ((x * 5 + y * 11) % 37 === 0) return [128, 104, 78]; // a pebble
    return pick(roll, [
      [0.25, [176, 142, 100]],
      [0.8, [196, 162, 116]],
      [1.5, [212, 180, 132]],
    ]);
  },
  [KIND.SAND]: (roll) =>
    pick(roll, [
      [0.2, [206, 190, 140]],
      [0.85, [226, 212, 162]],
      [1.5, [240, 230, 188]],
    ]),
  [KIND.ROCK]: (roll, x, y) => {
    // Layers, with a dark seam between them every few pixels.
    if (y % 5 === 4) return roll < 0.75 ? [70, 62, 72] : [92, 82, 90];
    const shift = y % 10 < 5 ? 0 : 3;
    if ((x + shift) % 8 === 0 && roll < 0.7) return [78, 70, 80]; // a crack
    return pick(roll, [
      [0.3, [112, 100, 104]],
      [0.8, [130, 116, 118]],
      [1.5, [150, 136, 134]],
    ]);
  },
  [KIND.BED]: (roll) =>
    pick(roll, [
      [0.5, [22, 40, 80]],
      [1.5, [28, 50, 96]],
    ]),
};

/**
 * Returns { texture, averages }: the atlas, and each kind's average colour,
 * which the ground fades to far off so the tiles do not sparkle there.
 */
export function createTileAtlas() {
  const random = seededRandom(404);
  const sums = Array.from({ length: KINDS }, () => [0, 0, 0]);

  const texture = paintPixels(SIZE, SIZE * KINDS, (x, row) => {
    // paintPixels counts rows from the top; kind 0 is the bottom of the atlas.
    const kind = KINDS - 1 - Math.floor(row / SIZE);
    const colour = PAINTERS[kind](random(), x, row % SIZE);
    for (let c = 0; c < 3; c++) sums[kind][c] += colour[c];
    return colour;
  });

  const averages = sums.map(([r, g, b]) =>
    new THREE.Color().setRGB(
      r / (SIZE * SIZE * 255),
      g / (SIZE * SIZE * 255),
      b / (SIZE * SIZE * 255),
      THREE.SRGBColorSpace,
    ),
  );

  return { texture, averages };
}
