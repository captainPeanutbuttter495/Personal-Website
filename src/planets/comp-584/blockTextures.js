// src/planets/comp-584/blockTextures.js
// The block faces, painted pixel by pixel in code: 16 by 16, like the game's
// own, and kept sharp when drawn large. Every texture is made from a seed, so
// it comes out the same on each visit.
import * as THREE from "three";

const SIZE = 16;

/** A small repeatable random number generator: 0 to 1 on every call. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Paints a 16x16 texture. `pixel(x, y, random)` returns the [r, g, b] of one
 * pixel, each 0 to 255.
 */
function paint(seed, pixel) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const random = seededRandom(seed);

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const [r, g, b] = pixel(x, y, random);
      const i = (y * SIZE + x) * 4;
      image.data[i] = r;
      image.data[i + 1] = g;
      image.data[i + 2] = b;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter; // hard pixels up close
  return texture;
}

/** One of the colours, picked by a random number against rising thresholds. */
function pick(roll, choices) {
  for (const [limit, colour] of choices) {
    if (roll < limit) return colour;
  }
  return choices[choices.length - 1][1];
}

/** Pale yellow stone with darker dents and a few light flecks. */
export function createEndStoneTexture() {
  return paint(11, (x, y, random) => {
    // Soft blotches, so the dents gather in patches instead of as static.
    const blotch =
      Math.sin(x * 0.9 + 1.3) * Math.sin(y * 1.1 + 0.4) +
      Math.sin((x + y) * 0.6 + 2.0) * 0.6;
    const roll = random() + blotch * 0.14;
    return pick(roll, [
      [0.16, [190, 186, 128]],
      [0.42, [208, 206, 146]],
      [0.84, [221, 223, 165]],
      [1.5, [238, 240, 188]],
    ]);
  });
}

/** Near-black with dull purple veins. */
export function createObsidianTexture() {
  return paint(23, (x, y, random) => {
    const vein = Math.sin(x * 0.7 + y * 1.3) + Math.sin(x * 1.9 - y * 0.5 + 1.0);
    const roll = random() + vein * 0.1;
    return pick(roll, [
      [0.5, [16, 12, 26]],
      [0.8, [26, 19, 42]],
      [0.95, [44, 30, 70]],
      [1.5, [70, 48, 104]],
    ]);
  });
}

/** Rough grey, high contrast. */
export function createBedrockTexture() {
  return paint(37, (x, y, random) => {
    const roll = random();
    return pick(roll, [
      [0.25, [38, 38, 40]],
      [0.6, [74, 74, 78]],
      [0.88, [104, 104, 108]],
      [1.5, [146, 146, 150]],
    ]);
  });
}

/** The dull purple stem of a chorus plant. */
export function createChorusTexture() {
  return paint(41, (x, y, random) => {
    const roll = random();
    return pick(roll, [
      [0.25, [78, 48, 84]],
      [0.75, [102, 66, 108]],
      [1.5, [128, 90, 134]],
    ]);
  });
}

/** The pale flower at the tip of a chorus plant. */
export function createChorusFlowerTexture() {
  return paint(43, (x, y, random) => {
    const edge = x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1;
    const roll = random();
    if (edge) return roll < 0.5 ? [120, 88, 128] : [146, 112, 152];
    return pick(roll, [
      [0.3, [176, 150, 180]],
      [0.8, [204, 184, 208]],
      [1.5, [232, 220, 236]],
    ]);
  });
}

/** The exit portal's surface: black, with a few small coloured stars. */
export function createPortalTexture() {
  return paint(53, (x, y, random) => {
    const roll = random();
    if (roll > 0.955) return [150, 230, 215];
    if (roll > 0.92) return [150, 90, 220];
    if (roll > 0.88) return [40, 70, 90];
    return [4, 6, 12];
  });
}
