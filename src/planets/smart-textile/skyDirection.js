// src/planets/smart-textile/skyDirection.js
import * as THREE from "three";

import { MOON_AZIMUTH, MOON_ELEVATION } from "./tuning";

/**
 * The direction of a point in the sky. Azimuth 0 is straight behind the tree
 * as the page opens (toward -z) and positive swings right; elevation is
 * degrees above the horizon.
 */
export function skyDirection(azimuth, elevation) {
  const around = THREE.MathUtils.degToRad(azimuth);
  const up = THREE.MathUtils.degToRad(elevation);
  return new THREE.Vector3(
    Math.sin(around) * Math.cos(up),
    Math.sin(up),
    -Math.cos(around) * Math.cos(up),
  );
}

export const MOON_DIRECTION = skyDirection(MOON_AZIMUTH, MOON_ELEVATION);
