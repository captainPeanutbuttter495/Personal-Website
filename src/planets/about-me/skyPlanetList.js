// src/planets/about-me/skyPlanetList.js
// The other planets of the galaxy and where each hangs in this planet's sky.
// Shared by the planets themselves (SkyPlanets.jsx) and the rocket, which
// flies off toward one of them.
import { PLANETS } from "../index";
import { skyDirection } from "./skyDirection";
import { SKY_PLANET_SPOTS } from "./tuning";

// How far off they hang, from the middle of the island: inside the sky, and
// outside everything on the sea, so the island is always in front of them.
export const SKY_PLANET_DISTANCE = 3800;

const OTHERS = PLANETS.filter((planet) => planet.ring !== "center");

export const SKY_PLANETS = OTHERS.map((planet, i) => {
  const [azimuth, elevation] = SKY_PLANET_SPOTS[i % SKY_PLANET_SPOTS.length];
  const direction = skyDirection(azimuth, elevation);

  return {
    planet,
    direction, // the way to it
    position: direction.clone().multiplyScalar(SKY_PLANET_DISTANCE),
  };
});
