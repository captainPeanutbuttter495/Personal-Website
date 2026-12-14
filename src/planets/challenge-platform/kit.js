// src/planets/challenge-platform/kit.js
// The materials the whole station is made of, and the two planes that part
// the solid station from its drawing. Everything solid is cut away on the
// far side of the wipe and every drawn line on the near side, so moving the
// wipe across the station turns one into the other. Made once by the scene
// and handed to each thing in it.
import * as THREE from "three";

import {
  COLORS,
  LAMP_BRIGHTNESS,
  LINE_STRENGTH,
  WINDOW_BRIGHTNESS,
} from "./tuning";

/** The colour a status's lines are drawn in. */
export function lineColor(status) {
  return status === "planned" || status === "dock" || status === "launched"
    ? COLORS.steel
    : COLORS.amber;
}

export function createKit() {
  // Kept up to date every frame by the scene, from the wipe in the state.
  const solidPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 1000);
  const drawPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -1000);
  const solidSide = [solidPlane];
  const drawSide = [drawPlane];
  const made = [];

  function keep(material) {
    made.push(material);
    return material;
  }

  /** Plating: lit by the sun from behind and by the world from below. */
  function plating(color, extra = {}) {
    return keep(
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.35,
        roughness: 0.62,
        clippingPlanes: solidSide,
        // Set back a little, so the lines drawn along its edges show.
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        ...extra,
      }),
    );
  }

  /** Something that gives light: brighter than white, so that it glows. */
  function light(color, brightness, extra = {}) {
    return keep(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(brightness),
        toneMapped: false,
        clippingPlanes: solidSide,
        ...extra,
      }),
    );
  }

  /**
   * A line material of its own for one thing, so that it can brighten by
   * itself: `drawn` for the lines of the drawing, otherwise for the lines
   * laid over the solid station.
   */
  function line(status, drawn, extra = {}) {
    const [usual, inDrawing] = LINE_STRENGTH[status] ?? LINE_STRENGTH.built;
    const material = keep(
      new THREE.LineBasicMaterial({
        color: lineColor(status),
        transparent: true,
        opacity: drawn ? inDrawing : usual,
        depthWrite: false,
        toneMapped: false,
        clippingPlanes: drawn ? drawSide : solidSide,
        ...extra,
      }),
    );
    material.userData.strength = drawn ? inDrawing : usual;
    return material;
  }

  return {
    solidPlane,
    drawPlane,
    solidSide,
    drawSide,

    hull: plating(COLORS.hull),
    dark: plating(COLORS.hullDark, { roughness: 0.8 }),
    window: light(COLORS.window, WINDOW_BRIGHTNESS),
    lamp: light(COLORS.amber, LAMP_BRIGHTNESS),
    blinker: light(COLORS.amber, LAMP_BRIGHTNESS), // the running lights, which blink

    plating,
    light,
    line,

    /** Moves the two planes to where the wipe is. */
    setWipe(normal, place) {
      // Solid where normal . point is over `place`; drawn where it is under.
      solidPlane.normal.copy(normal);
      solidPlane.constant = -place;
      drawPlane.normal.copy(normal).negate();
      drawPlane.constant = place;
    },

    dispose() {
      made.forEach((material) => material.dispose());
    },
  };
}
