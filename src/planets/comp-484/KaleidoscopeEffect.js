// src/planets/comp-484/KaleidoscopeEffect.js
// Folds the picture into mirrored wedges about a point, like looking down a
// kaleidoscope. Part of the way on, the picture is pulled toward its folded
// self, so the mirrors seem to grow out of it.
import { Effect } from "postprocessing";
import { Uniform, Vector2 } from "three";

const FRAGMENT = /* glsl */ `
  uniform float mirrors;     // how much of the effect is on, 0 to 1
  uniform float mirrorCount; // wedges all the way round; a whole number
  uniform float mirrorTurn;  // radians the wedges have turned
  uniform vec2 mirrorCentre;

  void mainUv(inout vec2 uv) {
    if (mirrors > 0.0) {
      vec2 p = (uv - mirrorCentre) * vec2(aspect, 1.0);
      float r = length(p);
      float wedge = 3.14159265 / mirrorCount;

      // Every wedge is folded onto the first, and every other one flipped,
      // so each edge meets its own reflection.
      float a = atan(p.y, p.x) + mirrorTurn;
      a = abs(mod(a, 2.0 * wedge) - wedge) - mirrorTurn;

      vec2 folded = mirrorCentre + r * vec2(cos(a), sin(a)) / vec2(aspect, 1.0);
      uv = mix(uv, folded, mirrors);
    }

    // Anything pushed past the edge of the picture comes back mirrored,
    // so the edges never smear.
    uv = 1.0 - abs(1.0 - mod(uv, 2.0));
  }
`;

export class KaleidoscopeEffect extends Effect {
  constructor() {
    super("KaleidoscopeEffect", FRAGMENT, {
      uniforms: new Map([
        ["mirrors", new Uniform(0)],
        ["mirrorCount", new Uniform(6)],
        ["mirrorTurn", new Uniform(0)],
        ["mirrorCentre", new Uniform(new Vector2(0.5, 0.5))],
      ]),
    });
  }

  /** @param {number} amount - 0 to 1 */
  set amount(amount) {
    this.uniforms.get("mirrors").value = amount;
  }

  /** @param {number} count - mirrored wedges all the way round */
  set folds(count) {
    this.uniforms.get("mirrorCount").value = count;
  }

  /** @param {number} radians */
  set turn(radians) {
    this.uniforms.get("mirrorTurn").value = radians;
  }

  /** @returns {Vector2} the point the wedges meet at, on the screen */
  get centre() {
    return this.uniforms.get("mirrorCentre").value;
  }
}
