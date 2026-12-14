// src/planets/coaching-dashboard/shared.js
// The few values every shader in the scene reads. They are set once a frame
// by CourtScene and handed to each material as they are, so all of them see
// the same moment.
import * as THREE from "three";

import { SIGNALS } from "./tuning";

export const shared = {
  uTime: { value: 0 },
  uBeat: { value: 0 }, // how hard the heart is beating this instant, 0 to 1
  // How many pixels a thing one metre wide covers, one metre from the camera.
  // A point's size in pixels is its width times this over its distance.
  uPixels: { value: 1 },
};

// The signal colours, ready for a shader or a material.
export const SIGNAL_COLORS = SIGNALS.map((hex) => new THREE.Color(hex));
