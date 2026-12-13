// src/planets/pokeshop/terrainShape.js
// The lie of the land: how high each tile of the ground stands and what it
// is made of. Shared by the ground itself and by everything that stands,
// walks or lands on it.
import {
  BELL_SPOT,
  GRASS_PATCHES,
  GRID,
  HILL_HEIGHT,
  MEADOW_REACH,
  PATHS,
  PATH_WIDTH,
  POND_RADIUS,
  POND_SHORE,
  POND_SPOT,
  RIDGE_BACK,
  RIDGE_FOOT,
  RIDGE_HEIGHT,
  RIDGE_STEP,
  RIDGE_WALL_STEP,
  SHOP_SPOT,
  SHOP_YARD,
  TILE,
} from "./tuning";

// What a tile is made of. The numbers are rows of the tile atlas (tiles.js).
export const KIND = {
  GRASS: 0,
  UNDERGROWTH: 1, // the dark ground under tall grass
  PATH: 2,
  SAND: 3,
  ROCK: 4,
  BED: 5, // the bottom of the pond
};
export const KINDS = 6;

export const HALF = GRID / 2; // tiles from the middle to the edge
export const EDGE = HALF * TILE; // the same in world units

function distanceToSegment(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax;
  const dz = bz - az;
  const along = Math.max(
    0,
    Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)),
  );
  return Math.hypot(x - ax - dx * along, z - az - dz * along);
}

function distanceToPath(x, z) {
  let nearest = Infinity;
  for (const path of PATHS) {
    for (let i = 0; i < path.length - 1; i++) {
      nearest = Math.min(nearest, distanceToSegment(x, z, path[i], path[i + 1]));
    }
  }
  return nearest;
}

/** Which patch of tall grass a spot is in, or -1. */
export function patchAt(x, z) {
  for (let i = 0; i < GRASS_PATCHES.length; i++) {
    const patch = GRASS_PATCHES[i];
    const a = (x - patch.x) / patch.rx;
    const b = (z - patch.z) / patch.rz;
    if (a * a + b * b < 1) return i;
  }
  return -1;
}

function shape(ix, iz) {
  const x = (ix + 0.5) * TILE;
  const z = (iz + 0.5) * TILE;

  if (z < RIDGE_BACK) {
    // The wall of rock at the back, with a ragged top.
    const beyond = Math.floor((RIDGE_BACK - z) / TILE) + 1;
    const ragged = Math.round(
      3 * Math.sin(x * 0.21 + 0.7) + 2 * Math.sin(x * 0.57 + 2.0),
    );
    return {
      height: RIDGE_HEIGHT + Math.max(1, beyond * RIDGE_WALL_STEP + ragged),
      kind: KIND.ROCK,
    };
  }
  if (z < RIDGE_FOOT) {
    const steps = Math.floor((RIDGE_FOOT - z) / TILE) + 1;
    return {
      height: Math.min(RIDGE_HEIGHT, steps * RIDGE_STEP),
      kind: KIND.GRASS,
    };
  }

  // Low rolling hills, stepped.
  let height = Math.max(
    0,
    Math.round(
      HILL_HEIGHT *
        (0.6 * Math.sin(x * 0.085 + 1.3) * Math.cos(z * 0.07 - 0.4) +
          0.4 * Math.sin((x - z) * 0.05 + 2.1)),
    ),
  );
  let kind = KIND.GRASS;

  // The mound the bell stands on.
  const toBell = Math.hypot(x - BELL_SPOT[0], z - BELL_SPOT[1]);
  if (toBell < 7) height += toBell < 2.4 ? 3 : toBell < 4.8 ? 2 : 1;

  // The shop's yard is flat.
  if (Math.hypot(x - SHOP_SPOT[0], z - SHOP_SPOT[1]) < SHOP_YARD) height = 1;

  const toPond = Math.hypot(x - POND_SPOT[0], z - POND_SPOT[1]);
  if (toPond < POND_RADIUS) {
    return { height: -1, kind: KIND.BED };
  }
  if (toPond < POND_RADIUS + POND_SHORE) {
    return { height: 0, kind: KIND.SAND };
  }

  if (distanceToPath(x, z) < PATH_WIDTH) kind = KIND.PATH;
  else if (patchAt(x, z) >= 0) kind = KIND.UNDERGROWTH;

  return { height, kind };
}

// Worked out once: the height and kind of every tile.
const heights = new Int8Array(GRID * GRID);
const kinds = new Uint8Array(GRID * GRID);
for (let iz = -HALF; iz < HALF; iz++) {
  for (let ix = -HALF; ix < HALF; ix++) {
    const tile = shape(ix, iz);
    const i = (iz + HALF) * GRID + ix + HALF;
    heights[i] = tile.height;
    kinds[i] = tile.kind;
  }
}

const inGrid = (ix, iz) =>
  ix >= -HALF && ix < HALF && iz >= -HALF && iz < HALF;

/** A tile's height, by its place in the grid; 0 beyond the edge of the land. */
export function tileHeight(ix, iz) {
  return inGrid(ix, iz) ? heights[(iz + HALF) * GRID + ix + HALF] : 0;
}

/** What a tile is made of, by its place in the grid. */
export function tileKind(ix, iz) {
  return inGrid(ix, iz) ? kinds[(iz + HALF) * GRID + ix + HALF] : KIND.GRASS;
}

/** How high the ground stands at a spot. */
export function groundAt(x, z) {
  return tileHeight(Math.floor(x / TILE), Math.floor(z / TILE));
}

/** What the ground is made of at a spot. */
export function kindAt(x, z) {
  return tileKind(Math.floor(x / TILE), Math.floor(z / TILE));
}

// What a creature walks round instead of through: [x, z, radius].
export const OBSTACLES = [
  [POND_SPOT[0], POND_SPOT[1], POND_RADIUS + 1],
  [SHOP_SPOT[0], SHOP_SPOT[1], SHOP_YARD],
  [BELL_SPOT[0], BELL_SPOT[1], 2.6],
];

/** Whether a creature may stand, or a berry land, at a spot. */
export function isOpenGround(x, z) {
  if (Math.abs(x) > MEADOW_REACH.x) return false;
  if (z > MEADOW_REACH.front || z < MEADOW_REACH.back) return false;
  return OBSTACLES.every(
    ([ox, oz, radius]) => Math.hypot(x - ox, z - oz) > radius + 0.4,
  );
}

/** A spot somewhere in a patch of tall grass, as [x, z]. */
export function spotInPatch(index, random = Math.random) {
  const patch = GRASS_PATCHES[index];
  for (let tries = 0; tries < 30; tries++) {
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random()) * 0.85;
    const x = patch.x + Math.cos(angle) * reach * patch.rx;
    const z = patch.z + Math.sin(angle) * reach * patch.rz;
    if (kindAt(x, z) === KIND.UNDERGROWTH) return [x, z];
  }
  return [patch.x, patch.z];
}
