// src/planets/hsi-website/shared.js
// The few values every shader on the map reads. They are set once a frame by
// NetworkScene and handed to each material as they are, so all of them see
// the same moment.
import { SIGNAL_DARK, SIGNAL_LIGHT } from "./networkState";
import { GLOW_DARK, SIGNALS } from "./tuning";

export const SIGNAL_COUNT = SIGNALS.length;

export const shared = {
  uTime: { value: 0 },
  uBlend: { value: 0 }, // 0 on the dark ground, 1 on the light
  uGlow: { value: GLOW_DARK }, // how much brighter than its colour a light is drawn
  // How many pixels a thing one unit wide covers, one unit from the camera.
  // A point's size in pixels is its width times this over its distance.
  uPixels: { value: 1 },
  uSignalDark: { value: SIGNAL_DARK },
  uSignalLight: { value: SIGNAL_LIGHT },
};

/** The lines that read a signal colour by its number, for a shader. */
export const SIGNAL_GLSL = /* glsl */ `
  uniform vec3 uSignalDark[${SIGNAL_COUNT}];
  uniform vec3 uSignalLight[${SIGNAL_COUNT}];
  uniform float uBlend;

  vec3 signalColor(float tint) {
    int which = int(tint + 0.5);
    return mix(uSignalDark[which], uSignalLight[which], uBlend);
  }
`;
