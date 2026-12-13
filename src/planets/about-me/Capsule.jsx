// src/planets/about-me/Capsule.jsx
// The landed capsule: the Work Experience panel. It stands on three legs
// with the mission patch on its side and a light in its window. A click on
// it launches the rocket beside it (see Rocket.jsx).
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { openModal } from "../../shared/modalStore";
import Hint from "./Hint";
import Strut from "./Strut";
import { islandHeightAt } from "./islandShape";
import { createPatchTexture } from "./patchTexture";
import {
  CAPSULE_COLOR,
  CAPSULE_SHIELD_COLOR,
  CAPSULE_SPOT,
  CAPSULE_WINDOW_GLOW,
} from "./tuning";
import { useThing } from "./useThing";

const [X, Z] = CAPSULE_SPOT;

// Heights above the sand, and the hull's radius at its foot and its head.
const SHIELD = 2.8; // the underside of the heat shield
const HULL_FOOT = 3.7;
const HULL_HEIGHT = 6.6;
const HULL_WIDE = 4.9;
const HULL_NARROW = 1.9;
const HULL_HEAD = HULL_FOOT + HULL_HEIGHT;
// How far the hull's side leans in from upright.
const LEAN = Math.atan((HULL_WIDE - HULL_NARROW) / HULL_HEIGHT);

const LEG_ANGLES = [0.5, 0.5 + (Math.PI * 2) / 3, 0.5 + (Math.PI * 4) / 3];

/** The hull's radius at a height above the sand. */
function hullRadiusAt(height) {
  const up = (height - HULL_FOOT) / HULL_HEIGHT;
  return HULL_WIDE + (HULL_NARROW - HULL_WIDE) * up;
}

/**
 * Something flat set on the hull's side: `around` is the angle round the
 * capsule (0 faces the sea in front) and `height` is above the sand.
 */
function OnHull({ around, height, children }) {
  return (
    <group rotation={[0, around, 0]}>
      <group position={[0, height, hullRadiusAt(height) + 0.04]} rotation={[-LEAN, 0, 0]}>
        {children}
      </group>
    </group>
  );
}

/**
 * @param {boolean} props.still - nothing is launched (reduced motion)
 * @param {Function} props.onLaunch - called on a click
 */
export default function Capsule({ still = false, onLaunch }) {
  const looks = useMemo(() => {
    const patch = createPatchTexture();
    return {
      patch,
      hull: new THREE.MeshStandardMaterial({
        color: CAPSULE_COLOR,
        roughness: 0.55,
        metalness: 0.2,
        flatShading: true,
      }),
      scorched: new THREE.MeshStandardMaterial({
        color: "#8F877C",
        roughness: 0.8,
        flatShading: true,
      }),
      shield: new THREE.MeshStandardMaterial({
        color: CAPSULE_SHIELD_COLOR,
        roughness: 0.9,
        flatShading: true,
      }),
      metal: new THREE.MeshStandardMaterial({
        color: "#6E7785",
        roughness: 0.5,
        metalness: 0.6,
      }),
      window: new THREE.MeshBasicMaterial({
        color: new THREE.Color("#FFD9A0").multiplyScalar(CAPSULE_WINDOW_GLOW),
      }),
      painted: new THREE.MeshStandardMaterial({
        map: patch,
        transparent: true,
        roughness: 0.7,
      }),
    };
  }, []);

  useEffect(
    () => () => {
      for (const look of Object.values(looks)) look.dispose();
    },
    [looks],
  );

  const [hovered, handlers] = useThing({
    onClick: onLaunch,
    onOpen: () => openModal("experience"),
  });

  return (
    <group position={[X, islandHeightAt(X, Z) - 0.3, Z]}>
      <group {...handlers}>
        {/* The legs, each with a pad for a foot. */}
        {LEG_ANGLES.map((angle) => {
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          return (
            <group key={angle}>
              <Strut
                from={[cos * 3.6, SHIELD + 0.3, sin * 3.6]}
                to={[cos * 6, 0.2, sin * 6]}
                radius={0.22}
                material={looks.metal}
              />
              <mesh material={looks.metal} position={[cos * 6, 0.15, sin * 6]}>
                <cylinderGeometry args={[0.8, 0.9, 0.3, 8]} />
              </mesh>
            </group>
          );
        })}

        {/* The heat shield, the hull above it, and the nose. */}
        <mesh material={looks.shield} position={[0, SHIELD + 0.45, 0]}>
          <cylinderGeometry args={[HULL_WIDE, 4.2, 0.9, 16]} />
        </mesh>
        <mesh material={looks.hull} position={[0, HULL_FOOT + HULL_HEIGHT / 2, 0]}>
          <cylinderGeometry args={[HULL_NARROW, HULL_WIDE, HULL_HEIGHT, 16]} />
        </mesh>
        {/* Scorched low down, from the way in. */}
        <mesh material={looks.scorched} position={[0, HULL_FOOT + 0.5, 0]}>
          <cylinderGeometry
            args={[hullRadiusAt(HULL_FOOT + 1) + 0.03, HULL_WIDE + 0.03, 1, 16]}
          />
        </mesh>
        <mesh material={looks.metal} position={[0, HULL_HEAD + 0.5, 0]}>
          <cylinderGeometry args={[1.3, HULL_NARROW, 1, 12]} />
        </mesh>
        <Strut
          from={[0.6, HULL_HEAD + 1, 0]}
          to={[1.4, HULL_HEAD + 4.2, 0.3]}
          radius={0.07}
          material={looks.metal}
        />

        {/* The window, lit from inside, and the mission patch. */}
        <OnHull around={0.55} height={HULL_FOOT + 3.6}>
          <mesh material={looks.metal}>
            <circleGeometry args={[1.15, 20]} />
          </mesh>
          <mesh material={looks.window} position={[0, 0, 0.03]}>
            <circleGeometry args={[0.85, 20]} />
          </mesh>
        </OnHull>
        <OnHull around={-0.5} height={HULL_FOOT + 2.7}>
          <mesh material={looks.painted}>
            <circleGeometry args={[1.35, 24]} />
          </mesh>
        </OnHull>
      </group>

      {hovered && (
        <Hint position={[0, HULL_HEAD + 7, 0]}>
          {still
            ? "Work Experience · double-click to open"
            : "Work Experience · click to launch the rocket, double-click to open"}
        </Hint>
      )}
    </group>
  );
}
