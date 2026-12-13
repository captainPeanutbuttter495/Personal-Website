// src/planets/comp-484/astralFlight.js
// The way out of the body and back: where the camera goes while the figure
// of light is out on its cord. Up and to one side, over the top of the
// spiral looking down on it, round, and then straight down its middle toward
// the core.
import * as THREE from "three";

import {
  ASTRAL_DIVE,
  ASTRAL_HEIGHT,
  ASTRAL_ROLL,
  ASTRAL_SIDE,
} from "./tuning";

const CORE = new THREE.Vector3();

function ease(t) {
  return t * t * (3 - 2 * t);
}

/**
 * Plans a flight from where the camera is now. It leaves on the other side
 * from the flight before, swings out a different distance each time, and
 * rolls whichever way comes up.
 *
 * @param {THREE.Camera} camera
 * @param {Object|null} last - the flight before this one, if there was one
 */
export function planFlight(camera, last) {
  const side = last ? -last.side : Math.random() < 0.5 ? -1 : 1;
  const reach = 0.7 + Math.random() * 0.6;
  const lift = 0.85 + Math.random() * 0.3;
  const start = camera.position.clone();

  return {
    side,
    roll: Math.random() < 0.5 ? -1 : 1,
    home: { position: start, quaternion: camera.quaternion.clone() },
    path: new THREE.CatmullRomCurve3(
      [
        start,
        new THREE.Vector3(side * ASTRAL_SIDE * reach, ASTRAL_HEIGHT * 0.5 * lift, 17),
        new THREE.Vector3(-side * ASTRAL_SIDE * 0.45 * reach, ASTRAL_HEIGHT * lift, 7),
        new THREE.Vector3(side * ASTRAL_SIDE * 0.3, ASTRAL_HEIGHT * 0.42, 13),
        new THREE.Vector3(0, 0.8, ASTRAL_DIVE + 7),
        new THREE.Vector3(0, 0.25, ASTRAL_DIVE),
      ],
      false,
      "centripetal",
    ),
    // Where the camera was when the cord pulled it back.
    left: { position: new THREE.Vector3(), quaternion: new THREE.Quaternion() },
  };
}

/**
 * Puts the camera where it is a share of the way out, looking at the core.
 *
 * @param {number} u - 0 at the start of the flight, 1 at the end of the dive
 */
export function flyOut(flight, u, camera) {
  const along = ease(u);
  flight.path.getPoint(along, camera.position);
  camera.up.set(0, 1, 0);
  camera.lookAt(CORE);
  // Over and back again, so the view is level at both ends.
  camera.rotateZ(flight.roll * ASTRAL_ROLL * Math.sin(Math.PI * along));
}

/** Notes where the camera is, for the pull back to start from. */
export function leave(flight, camera) {
  flight.left.position.copy(camera.position);
  flight.left.quaternion.copy(camera.quaternion);
}

/**
 * Puts the camera a share of the way back to where the flight began.
 *
 * @param {number} v - 0 where the cord pulled, 1 home again
 */
export function flyBack(flight, v, camera) {
  const along = ease(v);
  camera.position.lerpVectors(flight.left.position, flight.home.position, along);
  camera.quaternion.slerpQuaternions(
    flight.left.quaternion,
    flight.home.quaternion,
    along,
  );
}

export { ease };
