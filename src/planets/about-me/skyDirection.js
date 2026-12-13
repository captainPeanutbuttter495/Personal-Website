// src/planets/about-me/skyDirection.js
import * as THREE from "three";

import { MOON_AZIMUTH, MOON_ELEVATION } from "./tuning";

/**
 * The way to a place in the sky. Azimuth 0 is straight ahead as the page
 * opens and positive is to the right; elevation is how far above the horizon.
 * Both in degrees.
 */
export function skyDirection(azimuth, elevation, target = new THREE.Vector3()) {
  const around = THREE.MathUtils.degToRad(azimuth);
  const up = THREE.MathUtils.degToRad(elevation);
  return target.set(
    Math.sin(around) * Math.cos(up),
    Math.sin(up),
    -Math.cos(around) * Math.cos(up),
  );
}

/** The way to the moon. */
export const MOON_DIRECTION = skyDirection(MOON_AZIMUTH, MOON_ELEVATION);
