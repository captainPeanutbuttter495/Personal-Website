// src/planets/challenge-platform/Fleet.jsx
// The moored fleet: eight small finished ships along the dock's back rail,
// one for each other planet of the galaxy, each with a single lamp in that
// planet's colour. They are the work already launched, waiting while the
// ninth is built. Nothing says so unless a ship is scanned, or the drawing
// is up, where each is labelled.
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";

import Part from "./Part";
import { SHIPS, shipSpot } from "./layout";
import { shipShape } from "./partShapes";
import { NO_POINTER } from "./shared";
import { LAMP_BRIGHTNESS, SHIP_BOB, SHIP_LAMP_SIZE } from "./tuning";
import { useShape } from "./useShape";

const SPOTS = SHIPS.map((_, i) => shipSpot(i));

/**
 * @param {Object} props.kit - the scene's materials
 * @param {Object} props.yard - the scene's state
 * @param {Function} props.onHover - called with a ship's id ("ship-3"), or null
 * @param {Function} props.onPick - called with a ship's id when it is clicked
 */
export default function Fleet({ kit, yard, onHover, onPick }) {
  const shape = useShape(shipShape);
  const ships = useRef([]);
  // The lamps are not cut away by the wipe: they stay lit in the drawing.
  const lamps = useMemo(
    () => SHIPS.map((planet) => kit.light(planet.color, LAMP_BRIGHTNESS, { clippingPlanes: null })),
    [kit],
  );

  useFrame(() => {
    if (yard.still) return;
    ships.current.forEach((ship, i) => {
      if (ship) ship.position.y = SPOTS[i].y + SHIP_BOB * Math.sin(yard.time * 0.5 + i * 1.9);
    });
  });

  return SHIPS.map((planet, i) => (
    <group
      key={planet.route}
      ref={(group) => {
        ships.current[i] = group;
      }}
      position={SPOTS[i]}
      // The centre planet's ship is the flagship: a little larger.
      scale={planet.ring === "center" ? 1.25 : 1}
    >
      <Part
        id={`ship-${i}`}
        status="launched"
        dark
        shape={shape}
        kit={kit}
        yard={yard}
        hitAt={[0, 0, 0]}
        onHover={onHover}
        onPick={onPick}
      />
      <mesh position={[0.12, 0.34, 0]} material={lamps[i]} raycast={NO_POINTER}>
        <sphereGeometry args={[SHIP_LAMP_SIZE, 10, 8]} />
      </mesh>
    </group>
  ));
}
