// src/planets/about-me/islandShape.js
// The island's shape, shared by the island itself and by the things that
// stand on it.
import { ISLAND_HEIGHT, ISLAND_LENGTH, ISLAND_WIDTH } from "./tuning";

/** How far the shore is pushed in or out at an angle round the island. */
export function shoreAt(angle) {
  return 1 + 0.08 * Math.sin(angle * 3 + 0.7) + 0.05 * Math.sin(angle * 5 + 2.1);
}

/** The island's height at (x, z). Below 0 is under the sea. */
export function islandHeightAt(x, z) {
  const across = x / ISLAND_LENGTH;
  const along = z / ISLAND_WIDTH;
  const out = Math.hypot(across, along) / shoreAt(Math.atan2(along, across));
  const inside = 1 - out; // 1 in the middle, 0 at the shore, negative past it

  // Past the shore the sand runs down under the water.
  if (inside <= 0) return Math.max(inside * 14, -6);

  // A beach that rises quickly from the water and then levels off.
  const dome = ISLAND_HEIGHT * (1 - out ** 2.2);
  const dunes =
    Math.sin(x * 0.23 + 1.3) * Math.cos(z * 0.31 + 0.4) * 0.5 * Math.min(1, inside * 4);
  return dome + dunes;
}
