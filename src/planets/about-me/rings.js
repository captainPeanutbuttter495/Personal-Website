// src/planets/about-me/rings.js
// The rings of light on the sea. A click on the water starts one, and so do
// the rocket lifting off and a paper plane landing. SeaGlow.jsx draws them.
import { GLOW_DRIFT, GLOW_SIZE_MAX, GLOW_SIZE_MIN } from "./tuning";

export const RING_SLOTS = 8; // rings alight at once; the shader has the same number

export function createRings() {
  return {
    next: 0,
    list: Array.from({ length: RING_SLOTS }, () => ({
      x: 0,
      z: 0,
      born: -1000, // when it started, on the scene's clock
      size: 1,
      driftX: 0, // how it slides over the water, units per second
      driftZ: 0,
    })),
  };
}

/**
 * Starts a ring at (x, z). With no size given it gets one of its own; every
 * ring slides off its own way. The oldest ring gives up its place.
 */
export function addRing(rings, x, z, now, size) {
  const ring = rings.list[rings.next];
  rings.next = (rings.next + 1) % RING_SLOTS;

  const way = Math.random() * Math.PI * 2;
  const speed = Math.random() * GLOW_DRIFT;

  ring.x = x;
  ring.z = z;
  ring.born = now;
  ring.size = size ?? GLOW_SIZE_MIN + Math.random() * (GLOW_SIZE_MAX - GLOW_SIZE_MIN);
  ring.driftX = Math.cos(way) * speed;
  ring.driftZ = Math.sin(way) * speed;
}
