// src/planets/pokeshop/skyDirection.js
import * as THREE from "three";

import { MOON_AZIMUTH, MOON_ELEVATION } from "./tuning";

const { degToRad } = THREE.MathUtils;

/**
 * The way to a place in the sky. Azimuth 0 is straight ahead as the page
 * opens (toward -z) and positive is to the right; elevation is how far above
 * the horizon. Both in degrees.
 */
export function skyDirection(azimuth, elevation) {
  const around = degToRad(azimuth);
  const up = degToRad(elevation);
  return new THREE.Vector3(
    Math.sin(around) * Math.cos(up),
    Math.sin(up),
    -Math.cos(around) * Math.cos(up),
  );
}

export const MOON_DIRECTION = skyDirection(MOON_AZIMUTH, MOON_ELEVATION);
