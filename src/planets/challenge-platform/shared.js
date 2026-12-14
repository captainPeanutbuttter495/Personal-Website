// src/planets/challenge-platform/shared.js
// The few values every shader in the scene reads. They are set once a frame
// by ShipyardScene and handed to each material as they are, so all of them
// see the same moment.
import * as THREE from "three";

import { SIGNALS } from "./tuning";

export const shared = {
  uTime: { value: 0 },
  // How many pixels a thing one metre wide covers, one metre from the camera.
  // A point's size in pixels is its width times this over its distance.
  uPixels: { value: 1 },
};

// The signal colours, ready for a shader or a material.
export const SIGNAL_COLORS = SIGNALS.map((hex) => new THREE.Color(hex));

/** Keeps the pointer from landing on something that is only for show. */
export const NO_POINTER = () => null;
