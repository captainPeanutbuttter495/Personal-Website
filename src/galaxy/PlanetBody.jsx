// src/galaxy/PlanetBody.jsx
import BlackHoleBody from "./BlackHoleBody";
import CodePlanetBody from "./CodePlanetBody";
import HalfBuiltPlanetBody from "./HalfBuiltPlanetBody";
import KaleidoscopePlanetBody from "./KaleidoscopePlanetBody";
import NetworkPlanetBody from "./NetworkPlanetBody";
import OceanPlanetBody from "./OceanPlanetBody";
import ParticleBall from "./ParticleBall";
import PetalPlanetBody from "./PetalPlanetBody";
import PixelPlanetBody from "./PixelPlanetBody";
import PulsePlanetBody from "./PulsePlanetBody";

/**
 * A planet's body: a ball of particles, unless its registry entry asks for
 * another look. Drawn in the galaxy, and again, far off, in the sky of the
 * About Me page.
 *
 * @param {Object} props.planet - an entry of the planet registry
 * @param {number} props.radius - the body's radius
 * @param {number} props.particleCount - for the ball of particles
 * @param {Object} props.handlers - pointer handlers for the whole body
 */
export default function PlanetBody({ planet, radius, particleCount, handlers }) {
  const { color, look } = planet;

  if (look === "black-hole") {
    return <BlackHoleBody color={color} handlers={handlers} />;
  }
  if (look === "matrix") {
    return <CodePlanetBody color={color} radius={radius} handlers={handlers} />;
  }
  if (look === "sakura") {
    return <PetalPlanetBody color={color} radius={radius} handlers={handlers} />;
  }
  if (look === "kaleidoscope") {
    return <KaleidoscopePlanetBody radius={radius} handlers={handlers} />;
  }
  if (look === "ocean") {
    return <OceanPlanetBody color={color} radius={radius} handlers={handlers} />;
  }
  if (look === "pixel-world") {
    return <PixelPlanetBody color={color} radius={radius} handlers={handlers} />;
  }
  if (look === "network") {
    return <NetworkPlanetBody color={color} radius={radius} handlers={handlers} />;
  }
  if (look === "pulse") {
    return <PulsePlanetBody color={color} radius={radius} handlers={handlers} />;
  }
  if (look === "half-built") {
    return <HalfBuiltPlanetBody color={color} radius={radius} handlers={handlers} />;
  }
  return (
    <ParticleBall
      color={color}
      radius={radius}
      particleCount={particleCount}
      handlers={handlers}
    />
  );
}
