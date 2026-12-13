// src/planets/comp-484/RippleEffect.js
// Rings of colour spreading over the picture from wherever it was clicked.
// Each ring pushes the picture outward as it passes and tints it. Up to four
// at once; a fifth takes the place of the oldest.
import { Effect } from "postprocessing";
import { Color, Uniform, Vector4 } from "three";

import { RIPPLE_SLOTS, rippleStrength } from "./trip";
import { RIPPLE_BEND, RIPPLE_GLOW } from "./tuning";

// One ring is two uniforms: where it is (x, y, how far it has spread, how
// strong it still is) and its colour (r, g, b, its width).
const FRAGMENT = /* glsl */ `
  uniform vec4 ringA, ringB, ringC, ringD;
  uniform vec4 tintA, tintB, tintC, tintD;
  uniform float ringBend, ringGlow;

  // How much of a ring lies on this point: 1 on the ring, 0 away from it.
  float ringBand(vec4 ring, float width, vec2 uv, out vec2 outward) {
    vec2 p = (uv - ring.xy) * vec2(aspect, 1.0);
    float d = length(p);
    outward = d > 0.0001 ? p / d : vec2(0.0);
    float off = (d - ring.z) / width;
    return exp(-off * off) * ring.w;
  }

  void mainUv(inout vec2 uv) {
    vec2 screen = uv;
    vec2 outward;
    vec2 push = vec2(0.0);
    if (ringA.w > 0.0) push += ringBand(ringA, tintA.a, screen, outward) * outward;
    if (ringB.w > 0.0) push += ringBand(ringB, tintB.a, screen, outward) * outward;
    if (ringC.w > 0.0) push += ringBand(ringC, tintC.a, screen, outward) * outward;
    if (ringD.w > 0.0) push += ringBand(ringD, tintD.a, screen, outward) * outward;
    uv -= push * ringBend / vec2(aspect, 1.0);
  }

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    // vUv is the place on the screen, before any of the bending.
    vec2 outward;
    vec3 glow = vec3(0.0);
    if (ringA.w > 0.0) glow += ringBand(ringA, tintA.a, vUv, outward) * tintA.rgb;
    if (ringB.w > 0.0) glow += ringBand(ringB, tintB.a, vUv, outward) * tintB.rgb;
    if (ringC.w > 0.0) glow += ringBand(ringC, tintC.a, vUv, outward) * tintC.rgb;
    if (ringD.w > 0.0) glow += ringBand(ringD, tintD.a, vUv, outward) * tintD.rgb;
    outputColor = vec4(inputColor.rgb + glow * ringGlow, inputColor.a);
  }
`;

const NAMES = ["A", "B", "C", "D"];
const color = new Color();

export class RippleEffect extends Effect {
  constructor() {
    const uniforms = new Map([
      ["ringBend", new Uniform(RIPPLE_BEND)],
      ["ringGlow", new Uniform(RIPPLE_GLOW)],
    ]);
    for (const name of NAMES.slice(0, RIPPLE_SLOTS)) {
      uniforms.set(`ring${name}`, new Uniform(new Vector4()));
      uniforms.set(`tint${name}`, new Uniform(new Vector4(0, 0, 0, 0.1)));
    }
    super("RippleEffect", FRAGMENT, { uniforms });
  }

  /** Takes the rings as they stand this frame from the trip's state. */
  follow(trip) {
    trip.ripples.forEach((ripple, i) => {
      const ring = this.uniforms.get(`ring${NAMES[i]}`).value;
      const tint = this.uniforms.get(`tint${NAMES[i]}`).value;
      const strength = rippleStrength(trip, ripple);
      if (strength <= 0) {
        ring.w = 0;
        return;
      }

      const age = trip.clock - ripple.born;
      ring.set(ripple.x, ripple.y, age * ripple.speed, strength);
      color.setHSL(ripple.hue, 1, 0.55);
      tint.set(color.r, color.g, color.b, ripple.width);
    });
  }
}
