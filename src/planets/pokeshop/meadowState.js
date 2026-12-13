// src/planets/pokeshop/meadowState.js
// What the things in the meadow tell one another: where the grass is
// shaking, where a berry lies, when the bell last rang. It changes every
// frame and is read every frame, so it is a plain object kept out of React's
// state.

export function createMeadow() {
  return {
    time: 0, // seconds the meadow has been moving

    // Where the grass shakes. `moving` is written afresh each frame by
    // whatever is creeping through it; `shakes` are set off by a click and
    // die away.
    moving: [],
    shakes: [],

    clicks: [], // clicks on the tall grass, waiting for the creatures: { x, z, patch }
    berries: [], // see Berries.jsx

    ring: { at: -Infinity, count: 0 }, // the bell
    // A fright for the small birds: where, how far it carries, and when.
    scare: { x: 0, z: 0, radius: 0, at: -Infinity },
    // The last thing the fireflies part round.
    push: { x: 0, z: 0, at: -Infinity },

    // Which way the last creature bolted and the last berry flew in from,
    // so the next goes another way.
    lastDart: Math.random() * Math.PI * 2,
    lastThrow: Math.random() * Math.PI * 2,

    /** The grass shakes here this frame. */
    rustle(x, z, strength) {
      this.moving.push({ x, z, strength });
    },

    /** The grass shakes here and dies away. */
    shake(x, z, strength) {
      this.shakes.push({ x, z, strength, at: this.time });
    },

    frighten(x, z, radius) {
      this.scare.x = x;
      this.scare.z = z;
      this.scare.radius = radius;
      this.scare.at = this.time;
    },
  };
}

/** A number between the two of a [least, most] pair. */
export function between([least, most]) {
  return least + Math.random() * (most - least);
}

/** The difference between two angles, from -PI to PI. */
export function angleBetween(a, b) {
  let difference = (a - b) % (Math.PI * 2);
  if (difference > Math.PI) difference -= Math.PI * 2;
  if (difference < -Math.PI) difference += Math.PI * 2;
  return difference;
}

/**
 * A new direction: anywhere round the compass, except within `least` radians
 * of the last one.
 */
export function turnedFrom(last, least) {
  return last + least + Math.random() * (Math.PI * 2 - 2 * least);
}
