// src/planets/comp-484/BreathingEffect.js
// Makes the whole picture breathe: it swells out from the middle and sinks
// back, and wavers a little as it does, the way still things seem to move.
import { Effect } from "postprocessing";
import { Uniform } from "three";

import {
  BREATH_DRIFT,
  BREATH_DRIFT_SPEED,
  BREATH_SPEED,
  BREATH_SWELL,
} from "./tuning";

const FRAGMENT = /* glsl */ `
  uniform float breath;      // how much of the effect is on, 0 to 1
  uniform float breathClock; // seconds
  uniform float breathSwell, breathDrift, breathSpeed, breathDriftSpeed;

  void mainUv(inout vec2 uv) {
    vec2 p = uv - 0.5;
    float r = length(p);

    // In and out, most in the middle and not at all at the corners.
    float swell = sin(breathClock * breathSpeed) * breathSwell * breath;
    p *= 1.0 - swell * max(0.0, 1.0 - r * 1.4);

    // Two slow waves each way, out of step, so the wavering never repeats.
    float t = breathClock * breathDriftSpeed;
    vec2 waver = vec2(
      sin(uv.y * 6.0 + t * 1.1) + sin(uv.y * 13.0 - t * 0.7),
      cos(uv.x * 7.0 + t) + cos(uv.x * 11.0 + t * 0.8)
    );

    uv = 0.5 + p + waver * breathDrift * breath;
  }
`;

export class BreathingEffect extends Effect {
  constructor() {
    super("BreathingEffect", FRAGMENT, {
      uniforms: new Map([
        ["breath", new Uniform(0)],
        ["breathClock", new Uniform(0)],
        ["breathSwell", new Uniform(BREATH_SWELL)],
        ["breathDrift", new Uniform(BREATH_DRIFT)],
        ["breathSpeed", new Uniform(BREATH_SPEED)],
        ["breathDriftSpeed", new Uniform(BREATH_DRIFT_SPEED)],
      ]),
    });
  }

  /** @param {number} amount - 0 to 1 */
  set amount(amount) {
    this.uniforms.get("breath").value = amount;
  }

  /** @param {number} seconds */
  set clock(seconds) {
    this.uniforms.get("breathClock").value = seconds;
  }
}
