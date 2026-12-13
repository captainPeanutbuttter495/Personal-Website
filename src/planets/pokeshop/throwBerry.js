// src/planets/pokeshop/throwBerry.js
import { turnedFrom } from "./meadowState";
import { groundAt } from "./terrainShape";
import {
  BERRY_FLIGHT,
  BERRY_LIMIT,
  BERRY_MIN_TURN,
  BERRY_THROW_DISTANCE,
} from "./tuning";

const MIN_TURN = (BERRY_MIN_TURN * Math.PI) / 180;

/** Throws a berry to land at (x, z). */
export function throwBerry(meadow, x, z) {
  // From a new side each time.
  meadow.lastThrow = turnedFrom(meadow.lastThrow, MIN_TURN);

  // No more than the limit lie about: the oldest goes.
  const lying = meadow.berries.filter((berry) => !berry.gone);
  if (lying.length >= BERRY_LIMIT) lying[0].gone = true;

  meadow.berries.push({
    x,
    y: groundAt(x, z),
    z,
    fromX: x + Math.cos(meadow.lastThrow) * BERRY_THROW_DISTANCE,
    fromZ: z + Math.sin(meadow.lastThrow) * BERRY_THROW_DISTANCE,
    at: meadow.time,
    landAt: meadow.time + BERRY_FLIGHT,
    left: 1,
    eaters: 0,
    called: false,
    gone: false,
    goneAt: null,
    landed: false,
  });
}
