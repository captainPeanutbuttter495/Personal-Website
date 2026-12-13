// src/planets/comp-584/islandLayout.js
// Works out where every block of the End island goes: the end stone island
// itself, the obsidian pillars with a crystal on each, the chorus plants and
// the exit portal in the middle. No drawing here; EndIsland.jsx does that.
//
// Blocks sit on whole-number coordinates, one unit each, with the ground at
// the centre of the island at y = 0. Everything comes from ISLAND_SEED, so
// the island is the same on every visit.
import { seededRandom } from "../../shared/seededRandom";
import {
  CHORUS_PLANTS,
  ISLAND_BUMPS,
  ISLAND_DEPTH,
  ISLAND_RADIUS,
  ISLAND_SEED,
  PILLAR_HEIGHTS,
  PILLAR_RING_RADIUS,
} from "./tuning";

const NEIGHBOURS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

// Pillars this tall or taller get the wide shape.
const WIDE_PILLAR_HEIGHT = 13;
// The ground is kept level out to here, for the portal to sit on.
const PORTAL_FLAT_RADIUS = 5;
const PORTAL_INNER_RADIUS = 2.6;
const PORTAL_RIM_RADIUS = 3.7;
const PORTAL_PILLAR_HEIGHT = 4;

const key = (x, z) => `${x},${z}`;
const clamp01 = (value) => Math.min(1, Math.max(0, value));

function smoothstep(from, to, value) {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** Smooth 2D noise, 0 to 1, from a grid of random values. */
function createNoise(random) {
  const GRID = 64;
  const values = Float32Array.from({ length: GRID * GRID }, () => random());
  const at = (x, y) =>
    values[(((y % GRID) + GRID) % GRID) * GRID + (((x % GRID) + GRID) % GRID)];

  return (x, y) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = smoothstep(0, 1, x - x0);
    const fy = smoothstep(0, 1, y - y0);
    const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx;
    const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return top + (bottom - top) * fy;
  };
}

/**
 * The island as columns: for each (x, z) that has ground, the y of its
 * highest and lowest block.
 */
function buildColumns(noise) {
  const columns = new Map();

  for (let x = -ISLAND_RADIUS; x <= ISLAND_RADIUS; x++) {
    for (let z = -ISLAND_RADIUS; z <= ISLAND_RADIUS; z++) {
      const dist = Math.hypot(x, z);
      const angle = Math.atan2(z, x);
      // The coastline wanders in and out as it goes round.
      const coast =
        ISLAND_RADIUS *
        (0.76 +
          0.24 * noise(Math.cos(angle) * 1.7 + 10, Math.sin(angle) * 1.7 + 10));
      if (dist > coast) continue;

      const inland = 1 - dist / coast; // 0 at the coast, 1 in the middle
      const rough = smoothstep(PORTAL_FLAT_RADIUS, PORTAL_FLAT_RADIUS + 3, dist);
      const top = Math.round(
        ISLAND_BUMPS * (noise(x * 0.13 + 40, z * 0.13 + 40) - 0.35) * rough,
      );
      // Thin at the coast, hanging deepest under the middle.
      const hang =
        1 +
        Math.pow(inland, 0.75) *
          ISLAND_DEPTH *
          (0.55 + 0.75 * noise(x * 0.21 + 80, z * 0.21 + 80));

      columns.set(key(x, z), { x, z, top, bottom: top - Math.round(hang) });
    }
  }

  return columns;
}

/** Only the blocks that can be seen: the island's skin, not its inside. */
function buildEndStone(columns, random) {
  const blocks = [];

  for (const { x, z, top, bottom } of columns.values()) {
    const around = NEIGHBOURS.map(([dx, dz]) => columns.get(key(x + dx, z + dz)));

    for (let y = bottom; y <= top; y++) {
      const seen =
        y === top ||
        y === bottom ||
        around.some((next) => !next || y > next.top || y < next.bottom);
      if (!seen) continue;

      // Darker the deeper it hangs, as if less light reached under there.
      const depth = clamp01((top - y) / ISLAND_DEPTH);
      blocks.push({
        x,
        y,
        z,
        shade: (0.86 + random() * 0.22) * (1 - 0.5 * depth),
      });
    }
  }

  return blocks;
}

/** A ring of obsidian pillars, each topped with bedrock and a crystal. */
function buildPillars(columns, random) {
  const obsidian = [];
  const bedrock = [];
  const crystals = [];
  const centres = [];

  PILLAR_HEIGHTS.forEach((height, i) => {
    const angle = (i / PILLAR_HEIGHTS.length) * Math.PI * 2 + 0.3;
    const cx = Math.round(Math.cos(angle) * PILLAR_RING_RADIUS);
    const cz = Math.round(Math.sin(angle) * PILLAR_RING_RADIUS);
    const wide = height >= WIDE_PILLAR_HEIGHT;
    const reach = wide ? 2 : 1;

    // The cells the pillar stands on: a square, or a fat plus when wide.
    const cells = [];
    for (let dx = -reach; dx <= reach; dx++) {
      for (let dz = -reach; dz <= reach; dz++) {
        if (wide && Math.abs(dx) + Math.abs(dz) > 3) continue;
        cells.push([dx, dz]);
      }
    }
    const inPillar = new Set(cells.map(([dx, dz]) => key(dx, dz)));

    const grounds = cells.map(
      ([dx, dz]) => columns.get(key(cx + dx, cz + dz))?.top,
    );
    const base = Math.max(0, ...grounds.filter((top) => top !== undefined));
    const summit = base + height;

    cells.forEach(([dx, dz], c) => {
      const outside = NEIGHBOURS.some(
        ([nx, nz]) => !inPillar.has(key(dx + nx, dz + nz)),
      );
      // Each cell starts on its own patch of ground.
      const from = (grounds[c] ?? base - 2) + 1;

      for (let y = from; y <= summit; y++) {
        if (!outside && y !== summit) continue;
        obsidian.push({
          x: cx + dx,
          y,
          z: cz + dz,
          shade: 0.8 + random() * 0.4,
        });
      }
    });

    bedrock.push({ x: cx, y: summit + 1, z: cz, shade: 1 });
    crystals.push({ position: [cx, summit + 2.7, cz], phase: random() * 6.28 });
    centres.push([cx, cz]);
  });

  return { obsidian, bedrock, crystals, centres };
}

/** Chorus plants: a stem, a side branch or two, a flower on every tip. */
function buildChorus(columns, random, pillarCentres) {
  const stems = [];
  const flowers = [];
  const planted = [];

  const farFrom = (spots, x, z, gap) =>
    spots.every(([sx, sz]) => Math.max(Math.abs(sx - x), Math.abs(sz - z)) >= gap);

  for (let tries = 0; tries < 400 && planted.length < CHORUS_PLANTS; tries++) {
    const angle = random() * Math.PI * 2;
    const dist = PORTAL_FLAT_RADIUS + 2 + random() * (ISLAND_RADIUS - 8);
    const x = Math.round(Math.cos(angle) * dist);
    const z = Math.round(Math.sin(angle) * dist);
    const ground = columns.get(key(x, z));
    // Not off the edge, not against a pillar, not crowding another plant.
    if (!ground || !columns.get(key(x + 2, z)) || !columns.get(key(x - 2, z))) continue;
    if (!columns.get(key(x, z + 2)) || !columns.get(key(x, z - 2))) continue;
    if (!farFrom(pillarCentres, x, z, 5) || !farFrom(planted, x, z, 4)) continue;
    planted.push([x, z]);

    const shade = () => 0.85 + random() * 0.3;
    const stemHeight = 2 + Math.floor(random() * 3);
    let y = ground.top;
    for (let i = 0; i < stemHeight; i++) stems.push({ x, y: ++y, z, shade: shade() });

    // Side branches off the top of the stem.
    const branches = 1 + Math.floor(random() * 2);
    const start = Math.floor(random() * NEIGHBOURS.length);
    for (let b = 0; b < branches; b++) {
      const [dx, dz] = NEIGHBOURS[(start + b * 2) % NEIGHBOURS.length];
      let by = y;
      stems.push({ x: x + dx, y: by, z: z + dz, shade: shade() });
      const rise = 1 + Math.floor(random() * 2);
      for (let i = 0; i < rise; i++) {
        stems.push({ x: x + dx, y: ++by, z: z + dz, shade: shade() });
      }
      flowers.push({ x: x + dx, y: by + 1, z: z + dz, shade: 1 });
    }

    // The stem itself carries on a little and flowers too.
    const more = 1 + Math.floor(random() * 2);
    for (let i = 0; i < more; i++) stems.push({ x, y: ++y, z, shade: shade() });
    flowers.push({ x, y: y + 1, z, shade: 1 });
  }

  return { stems, flowers };
}

/** The exit portal: a bedrock rim round a dark pool, a short pillar in it. */
function buildPortal() {
  const rim = [];
  const pool = [];
  const reach = Math.ceil(PORTAL_RIM_RADIUS);

  for (let x = -reach; x <= reach; x++) {
    for (let z = -reach; z <= reach; z++) {
      const dist = Math.hypot(x, z);
      if (dist > PORTAL_RIM_RADIUS) continue;
      if (dist > PORTAL_INNER_RADIUS) rim.push({ x, y: 1, z, shade: 1 });
      else if (dist > 0) pool.push({ x, y: 0.62, z, shade: 1 });
    }
  }
  for (let y = 1; y <= PORTAL_PILLAR_HEIGHT; y++) {
    rim.push({ x: 0, y, z: 0, shade: 1 });
  }

  return { rim, pool, eggBase: PORTAL_PILLAR_HEIGHT + 0.5 };
}

export function buildIsland() {
  const random = seededRandom(ISLAND_SEED);
  const noise = createNoise(random);
  const columns = buildColumns(noise);
  const pillars = buildPillars(columns, random);
  const chorus = buildChorus(columns, random, pillars.centres);
  const portal = buildPortal();

  return {
    endStone: buildEndStone(columns, random),
    obsidian: pillars.obsidian,
    bedrock: [...pillars.bedrock, ...portal.rim],
    crystals: pillars.crystals,
    chorusStems: chorus.stems,
    chorusFlowers: chorus.flowers,
    portalPool: portal.pool,
    eggBase: portal.eggBase,
  };
}
