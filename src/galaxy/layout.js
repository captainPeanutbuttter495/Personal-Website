// src/galaxy/layout.js
// Where every planet sits in the galaxy. The scene draws planets from it and
// the mission-control overlay flies the camera to them, so both always agree.
import { planetsInRing } from "../planets";
import {
  COURSES_RING_ANGLE_OFFSET,
  COURSES_RING_RADIUS,
  PROJECTS_RING_RADIUS,
} from "./tuning";

/** Planets spaced evenly on a circle around the centre. */
function ringPositions(planets, radius, angleOffset = 0) {
  return planets.map((planet, i) => {
    const angle = angleOffset + (i / planets.length) * Math.PI * 2;
    return [
      planet.label,
      [Math.cos(angle) * radius, 0, Math.sin(angle) * radius],
    ];
  });
}

/** planet label -> [x, y, z] */
export const PLANET_POSITIONS = new Map([
  ...planetsInRing("center").map((planet) => [planet.label, [0, 0, 0]]),
  ...ringPositions(planetsInRing("projects"), PROJECTS_RING_RADIUS),
  ...ringPositions(
    planetsInRing("courses"),
    COURSES_RING_RADIUS,
    COURSES_RING_ANGLE_OFFSET,
  ),
]);

export function planetPosition(planet) {
  return PLANET_POSITIONS.get(planet.label);
}
