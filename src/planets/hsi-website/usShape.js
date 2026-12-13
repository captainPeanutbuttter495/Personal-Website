// src/planets/hsi-website/usShape.js
// The shape of the lower 48 states, and how a place on the globe becomes a
// place in the scene. The outline is a sketch: enough points to read as the
// country at the size of a dot, no more.
import { MAP_SCALE } from "./tuning";

// [longitude, latitude], once round the country: down the west coast, along
// the southern border and the Gulf, up the east coast, and back along the
// northern border and the Great Lakes.
const OUTLINE = [
  // Pacific coast
  [-124.7, 48.4], [-124.1, 46.9], [-124.0, 46.2], [-124.1, 44.6],
  [-124.5, 42.8], [-124.2, 41.9], [-124.4, 40.4], [-123.8, 39.3],
  [-123.0, 38.0], [-122.5, 37.6], [-122.4, 37.1], [-121.9, 36.9],
  [-121.9, 36.6], [-121.4, 35.9], [-120.9, 35.4], [-120.6, 34.6],
  [-120.5, 34.45], [-119.3, 34.25], [-118.5, 34.0], [-118.4, 33.75],
  [-117.9, 33.6], [-117.3, 33.0], [-117.1, 32.53],
  // Southern border
  [-114.7, 32.7], [-114.8, 32.5], [-111.1, 31.33], [-108.2, 31.33],
  [-108.2, 31.78], [-106.5, 31.78], [-105.0, 30.65], [-104.5, 29.6],
  [-103.2, 29.0], [-102.5, 29.75], [-101.4, 29.77], [-100.4, 28.6],
  [-99.5, 27.5], [-99.1, 26.4], [-97.4, 25.85], [-97.15, 25.96],
  // Gulf coast
  [-97.3, 27.3], [-96.8, 28.2], [-95.2, 29.0], [-94.7, 29.5],
  [-93.8, 29.7], [-92.3, 29.5], [-91.3, 29.25], [-90.4, 29.1],
  [-89.4, 29.0], [-89.5, 29.9], [-89.4, 30.2], [-88.5, 30.35],
  [-88.0, 30.25], [-87.2, 30.3], [-86.0, 30.2], [-85.3, 29.7],
  [-84.3, 30.05], [-83.6, 29.6], [-82.8, 29.0],
  // Florida
  [-82.8, 27.9], [-82.1, 26.5], [-81.7, 25.9], [-81.1, 25.15],
  [-80.4, 25.2], [-80.15, 25.8], [-80.0, 26.8], [-80.6, 28.4],
  [-81.0, 29.3], [-81.4, 30.4],
  // Atlantic coast
  [-81.4, 31.0], [-80.9, 32.0], [-79.9, 32.7], [-79.0, 33.6],
  [-77.9, 33.9], [-76.6, 34.65], [-75.5, 35.25], [-75.9, 36.6],
  [-76.0, 37.1], [-75.5, 37.9], [-75.1, 38.5], [-74.9, 39.0],
  [-74.2, 39.7], [-74.0, 40.4], [-73.8, 40.6], [-72.0, 41.0],
  [-71.5, 41.4], [-70.7, 41.55], [-70.0, 41.7], [-70.1, 42.05],
  [-70.7, 42.2], [-70.8, 42.9], [-70.2, 43.6], [-69.0, 44.0],
  [-68.2, 44.3], [-67.0, 44.8],
  // Maine and the north-east
  [-67.8, 45.7], [-67.8, 47.07], [-68.3, 47.35], [-69.2, 47.45],
  [-70.0, 46.7], [-70.3, 45.9], [-71.5, 45.0], [-74.7, 45.0],
  // Lakes Ontario, Erie and Huron
  [-75.3, 44.8], [-76.4, 44.1], [-76.2, 43.55], [-77.5, 43.3],
  [-79.0, 43.25], [-78.9, 42.85], [-80.1, 42.15], [-81.7, 41.5],
  [-82.7, 41.45], [-83.5, 41.7], [-83.1, 42.3], [-82.5, 43.0],
  [-82.9, 44.05], [-83.9, 43.65], [-83.4, 45.05], [-84.7, 45.8],
  // The Upper Peninsula and Lake Superior
  [-84.7, 45.95], [-83.9, 46.0], [-84.4, 46.5], [-85.0, 46.75],
  [-86.2, 46.65], [-87.4, 46.55], [-87.8, 47.45], [-88.6, 47.1],
  [-89.6, 46.8], [-90.8, 46.9], [-92.1, 46.75], [-91.0, 47.45],
  [-89.6, 48.0],
  // Northern border
  [-90.8, 48.2], [-92.4, 48.4], [-93.5, 48.6], [-94.7, 48.75],
  [-95.15, 49.0], [-122.75, 49.0],
  // Puget Sound
  [-122.5, 48.3], [-122.8, 48.1], [-123.6, 48.15],
];

// Lake Michigan is inside that outline, so it is cut back out.
const LAKE_MICHIGAN = [
  [-87.5, 41.75], [-86.8, 41.8], [-86.3, 42.4], [-86.5, 43.6],
  [-86.25, 44.7], [-85.4, 45.3], [-85.0, 45.7], [-85.6, 45.95],
  [-86.6, 45.8], [-87.0, 45.6], [-87.6, 45.05], [-88.0, 44.55],
  [-87.5, 44.2], [-87.7, 43.7], [-87.9, 43.0], [-87.8, 42.3],
];

/* The projection is the one most maps of the United States use (Albers'
   equal-area conic), which is why the northern border curves the way it
   does on a wall map. */

const RADIANS = Math.PI / 180;
const PARALLEL_1 = 29.5 * RADIANS;
const PARALLEL_2 = 45.5 * RADIANS;
const ORIGIN_LAT = 37.5 * RADIANS;
const ORIGIN_LON = -96 * RADIANS;

const N = (Math.sin(PARALLEL_1) + Math.sin(PARALLEL_2)) / 2;
const C = Math.cos(PARALLEL_1) ** 2 + 2 * N * Math.sin(PARALLEL_1);
const RHO_0 = Math.sqrt(C - 2 * N * Math.sin(ORIGIN_LAT)) / N;

/** A place on the globe, flat: x to the east and y to the north, unscaled. */
function albers(lon, lat) {
  const rho = Math.sqrt(C - 2 * N * Math.sin(lat * RADIANS)) / N;
  const theta = N * (lon * RADIANS - ORIGIN_LON);
  return [rho * Math.sin(theta), RHO_0 - rho * Math.cos(theta)];
}

/**
 * The same ring of points with more put in along its long edges. A straight
 * edge on the globe is a curve on the map, so a long one (the 49th parallel)
 * needs points along it to bend with.
 */
function densify(ring, step = 1) {
  const out = [];
  ring.forEach(([lon, lat], i) => {
    const [nextLon, nextLat] = ring[(i + 1) % ring.length];
    const pieces = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(nextLon - lon), Math.abs(nextLat - lat)) / step),
    );
    for (let k = 0; k < pieces; k++) {
      out.push([
        lon + ((nextLon - lon) * k) / pieces,
        lat + ((nextLat - lat) * k) / pieces,
      ]);
    }
  });
  return out;
}

const flatLand = densify(OUTLINE).map(([lon, lat]) => albers(lon, lat));

// The middle of the country goes to the middle of the scene.
const xs = flatLand.map(([x]) => x);
const ys = flatLand.map(([, y]) => y);
const CENTER_X = (Math.min(...xs) + Math.max(...xs)) / 2;
const CENTER_Y = (Math.min(...ys) + Math.max(...ys)) / 2;

/**
 * Where a place on the globe is in the scene: x to the east, and z toward
 * the camera, so north is away from it.
 */
export function project(lon, lat) {
  const [x, y] = albers(lon, lat);
  return { x: (x - CENTER_X) * MAP_SCALE, z: -(y - CENTER_Y) * MAP_SCALE };
}

function toScene(ring) {
  return densify(ring).map(([lon, lat]) => project(lon, lat));
}

const LAND = toScene(OUTLINE);
const LAKE = toScene(LAKE_MICHIGAN);

function inside(ring, x, z) {
  let within = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) {
      within = !within;
    }
  }
  return within;
}

/** Whether a point of the scene is on the land of the lower 48. */
export function insideUS(x, z) {
  return inside(LAND, x, z) && !inside(LAKE, x, z);
}

/** The box the country fits in, in the scene. */
export const MAP_BOUNDS = {
  minX: Math.min(...LAND.map((p) => p.x)),
  maxX: Math.max(...LAND.map((p) => p.x)),
  minZ: Math.min(...LAND.map((p) => p.z)),
  maxZ: Math.max(...LAND.map((p) => p.z)),
};
