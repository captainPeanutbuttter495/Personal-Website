// src/planets/about-me/SkyPlanets.jsx
// The other planets of the galaxy, hanging in this one's sky: everything
// else on the site, seen from home. Each is drawn as it is in the galaxy,
// over its name, and a click on one flies to its page.
import { useEffect, useState } from "react";
import * as THREE from "three";

import PlanetBody from "../../galaxy/PlanetBody";
import { SPHERE_PARTICLES, SPHERE_RADIUS } from "../../galaxy/tuning";
import Hint from "./Hint";
import { SKY_PLANETS, SKY_PLANET_DISTANCE } from "./skyPlanetList";
import {
  CLICK_SLOP,
  SKY_PLANET_LABEL_SIZE,
  SKY_PLANET_SIZE,
} from "./tuning";

const { degToRad } = THREE.MathUtils;

const DISTANCE = SKY_PLANET_DISTANCE;
// A planet of the galaxy's size, grown until it covers SKY_PLANET_SIZE.
const SCALE = (Math.tan(degToRad(SKY_PLANET_SIZE)) * DISTANCE) / SPHERE_RADIUS;
// One degree of sky, in a planet's own measure.
const DEGREE = (Math.tan(degToRad(1)) * DISTANCE) / SCALE;
const LABEL_SIZE = SKY_PLANET_LABEL_SIZE * DEGREE;

// The planet's own body is given no handlers: at this distance its
// particles are too fine to hit, so an unseen ball takes the pointer.
const NO_HANDLERS = {};

function SkyPlanet({ entry, onDepart }) {
  const { planet, position } = entry;
  const [hovered, setHovered] = useState(false);

  const handlers = {
    onClick: (e) => {
      e.stopPropagation();
      if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
      document.body.style.cursor = "default";
      onDepart(planet);
    },
    onPointerOver: (e) => {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "default";
    },
  };

  return (
    <group position={position} scale={SCALE}>
      <PlanetBody
        planet={planet}
        radius={SPHERE_RADIUS}
        particleCount={SPHERE_PARTICLES}
        handlers={NO_HANDLERS}
      />
      <mesh visible={false} {...handlers}>
        <sphereGeometry args={[SPHERE_RADIUS * 1.25, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <Hint
        position={[0, -SPHERE_RADIUS - LABEL_SIZE * 2.4, 0]}
        size={LABEL_SIZE}
        color={planet.color}
        maxWidth={LABEL_SIZE * 13}
      >
        {planet.label}
      </Hint>
      {hovered && (
        <Hint position={[0, SPHERE_RADIUS + LABEL_SIZE * 2.2, 0]} size={LABEL_SIZE}>
          {planet.url ? "click to open its site" : "click to fly there"}
        </Hint>
      )}
    </group>
  );
}

/**
 * @param {Function} props.onDepart - called with the planet that was clicked
 */
export default function SkyPlanets({ onDepart }) {
  useEffect(
    () => () => {
      document.body.style.cursor = "default";
    },
    [],
  );

  return SKY_PLANETS.map((entry) => (
    <SkyPlanet key={entry.planet.label} entry={entry} onDepart={onDepart} />
  ));
}
