// src/shared/glyphAtlas.js
// The sheet of code glyphs behind everything Matrix-looking: the rain, the
// floor and the block on the COMP 467 page, and that planet in the galaxy.
// Painted in code, so there is no image to download.
import * as THREE from "three";

// Half-width katakana, digits and a few symbols, as in the film's rain.
// To use plain letters instead (on a device with no Japanese font the
// katakana come out as empty boxes), put any 64 characters here.
const GLYPHS =
  "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ" + "0123456789" + "Z:.=*+-<>";

/** Glyphs along one side of the sheet: it holds GLYPH_GRID x GLYPH_GRID. */
export const GLYPH_GRID = 8;

const CELL = 64; // pixels per glyph
// A glyph fills this much of its cell. The empty edge keeps one glyph from
// bleeding into the next when the sheet is drawn small.
const GLYPH_FILL = 0.72;
const FONT_STACK =
  "'MS Gothic', 'Yu Gothic', 'Hiragino Kaku Gothic ProN', 'Noto Sans CJK JP', 'Noto Sans JP', monospace";

/**
 * GLSL for reading the sheet. `glyph(sheet, seed, uv)` is how much of the
 * point `uv` the glyph picked by `seed` covers: `uv` runs 0 to 1 across the
 * glyph's cell, with y going up.
 */
export const GLYPH_GLSL = /* glsl */ `
  float glyphHash(float n) {
    return fract(sin(n * 12.9898) * 43758.5453);
  }

  float glyph(sampler2D sheet, float seed, vec2 uv) {
    const float GRID = ${GLYPH_GRID}.0;
    float index = floor(glyphHash(seed) * GRID * GRID);
    vec2 cell = vec2(mod(index, GRID), floor(index / GRID));
    // The sheet's first row is at the top of the texture.
    vec2 at = vec2(cell.x + uv.x, GRID - 1.0 - cell.y + uv.y) / GRID;
    // The rim of a cell is left dark. Where one cell meets the next the
    // lookup jumps across the sheet, and the pixel on the join would
    // otherwise pick up a smear of every glyph.
    vec2 inside = step(vec2(0.05), uv) * step(uv, vec2(0.95));
    return texture2D(sheet, at).r * inside.x * inside.y;
  }
`;

/**
 * A white-on-black sheet of glyphs; shaders read its red channel as how much
 * of a pixel the glyph covers. Dispose of it when done.
 */
export function createGlyphAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = CELL * GLYPH_GRID;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${Math.round(CELL * GLYPH_FILL)}px ${FONT_STACK}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const glyphs = Array.from(GLYPHS);
  for (let i = 0; i < GLYPH_GRID * GLYPH_GRID; i++) {
    const x = (i % GLYPH_GRID) * CELL + CELL / 2;
    const y = Math.floor(i / GLYPH_GRID) * CELL + CELL / 2;

    // Drawn back to front, as the film's glyphs are.
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.fillText(glyphs[i % glyphs.length], 0, 0, CELL * GLYPH_FILL);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4; // the floor is seen at a shallow angle
  return texture;
}
