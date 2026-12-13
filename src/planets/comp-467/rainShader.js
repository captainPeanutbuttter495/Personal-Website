// src/planets/comp-467/rainShader.js
// The GLSL shared by everything on this page that is made of falling code:
// the rain, the floor and the block's code portrait.
import { GLYPH_GLSL } from "../../shared/glyphAtlas";

export const RAIN_GLSL = /* glsl */ `
  ${GLYPH_GLSL}

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  /**
   * One cell of a strand of code.
   *
   *   strand - which strand; any number, as long as each strand has its own
   *   row    - which cell along the strand, counted the way the code runs
   *   uv     - the place within the cell, 0 to 1, y up
   *   speed  - cells per second the drops move
   *   gap    - cells from one drop to the next on the strand
   *   tail   - cells a drop's tail is long
   *
   * Returns (how much of the pixel the cell's glyph covers, how brightly the
   * cell glows: 1 at the head of a drop and fading down its tail, 1 if the
   * cell is the head of a drop and 0 if not).
   */
  vec3 codeCell(
    sampler2D sheet, float strand, float row, vec2 uv,
    float time, float speed, float gap, float tail
  ) {
    // The head moves a whole cell at a time: glyphs light up in place, they
    // do not slide.
    float head = floor(time * speed + hash(vec2(strand, 1.0)) * gap);
    float behind = mod(head - row, gap);
    // The max matters. On the last cell of a tail the division can come out
    // a hair over 1, and a power of a negative number is not a number: the
    // bloom then spreads that one bad pixel over the whole picture.
    float glow = pow(max(1.0 - behind / tail, 0.0), 1.7);

    // Most glyphs stay as they are; a few keep changing.
    float restless = pow(hash(vec2(strand, row)), 6.0);
    float changes = floor(
      time * (0.4 + restless * 9.0) + hash(vec2(row, strand)) * 10.0
    );
    float ink = glyph(sheet, strand * 7.31 + row * 3.17 + changes * 1.13, uv);

    return vec3(ink, glow, behind < 1.0 ? 1.0 : 0.0);
  }
`;
