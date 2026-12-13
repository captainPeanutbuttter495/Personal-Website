// src/shared/pixelArt.js
// Turns pixel art written as rows of letters into textures, kept sharp when
// drawn large. A sprite is a list of frames; a frame is a list of rows; each
// letter of a row is one pixel, looked up in the sprite's palette, and "." is
// see-through. Letters named in `lit` glow at night: the sprite shader reads
// that from the pixel's alpha.
import * as THREE from "three";

const SOLID = 255;
const LIT = 200;

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

function toTexture(data, width, height) {
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter; // hard pixels up close
  texture.minFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * All of a sprite's frames side by side in one texture.
 * Returns { texture, frames, width, height }, the last two in pixels of one
 * frame.
 */
export function createSheet({ frames, palette, lit = "" }) {
  const height = frames[0].length;
  const width = frames[0][0].length;
  const sheetWidth = width * frames.length;
  const data = new Uint8Array(sheetWidth * height * 4);
  const colours = Object.fromEntries(
    Object.entries(palette).map(([letter, hex]) => [letter, rgb(hex)]),
  );

  frames.forEach((rows, frame) => {
    rows.forEach((row, y) => {
      for (let x = 0; x < width; x++) {
        const colour = colours[row[x]];
        if (!colour) continue; // "." and anything not in the palette
        // The texture's first row is the bottom of the picture.
        const i = ((height - 1 - y) * sheetWidth + frame * width + x) * 4;
        data[i] = colour[0];
        data[i + 1] = colour[1];
        data[i + 2] = colour[2];
        data[i + 3] = lit.includes(row[x]) ? LIT : SOLID;
      }
    });
  });

  return {
    texture: toTexture(data, sheetWidth, height),
    frames: frames.length,
    width,
    height,
  };
}

/**
 * The three frames of a creature that walks, from one drawing: as drawn,
 * with its feet in their other position (`altFeet` replaces the last rows),
 * and with its eyes shut (the `eye` letter redrawn as the `lid` letter).
 */
export function walkFrames({ rows, altFeet = [], eye, lid }) {
  const stepped = [...rows.slice(0, rows.length - altFeet.length), ...altFeet];
  const blink = eye ? rows.map((row) => row.replaceAll(eye, lid)) : rows;
  return [rows, stepped, blink];
}

/**
 * A texture painted pixel by pixel. `pixel(x, y)` returns [r, g, b] or
 * [r, g, b, true] for a pixel that glows, each 0 to 255, or null for a
 * see-through one. y runs down from the top.
 */
export function paintPixels(width, height, pixel) {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const colour = pixel(x, y);
      if (!colour) continue;
      const i = ((height - 1 - y) * width + x) * 4;
      data[i] = colour[0];
      data[i + 1] = colour[1];
      data[i + 2] = colour[2];
      data[i + 3] = colour[3] ? LIT : SOLID;
    }
  }
  return toTexture(data, width, height);
}

/** One of the colours, picked by a random number against rising thresholds. */
export function pick(roll, choices) {
  for (const [limit, colour] of choices) {
    if (roll < limit) return colour;
  }
  return choices[choices.length - 1][1];
}
