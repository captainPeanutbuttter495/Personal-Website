// src/planets/smart-textile/islandShape.js
// The shape of the island, as numbers: where its shore runs and how high the
// ground is. Island.jsx draws it; the tree and the lanterns stand on it.
import { ISLAND_HEIGHT, ISLAND_RADIUS } from "./tuning";

/**
 * How far the shore is from the middle of the island, looking along `angle`
 * (radians). The shore wanders in and out, so it is not a plain circle.
 */
export function shoreRadius(angle) {
  return (
    ISLAND_RADIUS *
    (1 + 0.1 * Math.sin(3 * angle + 1) + 0.06 * Math.sin(5 * angle + 2.3))
  );
}

/**
 * Height of the ground at (x, z): a dome that meets the water at the shore
 * and carries on down beyond it.
 */
export function islandHeightAt(x, z) {
  const reach = Math.hypot(x, z) / shoreRadius(Math.atan2(z, x));
  if (reach >= 1) return -(reach - 1) * 4;
  return ISLAND_HEIGHT * Math.cos((reach * Math.PI) / 2) ** 0.8;
}
