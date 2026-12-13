// src/planets/about-me/FlagAndCase.jsx
// The mission flag and the flight case under it: the Resume panel. The flag
// flies the patch. A click throws the case open and a paper plane glides out
// of it over the sea, each one a different way from the last.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { openModal } from "../../shared/modalStore";
import Hint from "./Hint";
import PaperPlane from "./PaperPlane";
import { islandHeightAt } from "./islandShape";
import { createFlagTexture, createPatchTexture } from "./patchTexture";
import { createPlaneGeometry } from "./planeShape";
import {
  CASE_COLOR,
  CASE_OPEN_TIME,
  CASE_TRIM_COLOR,
  FLAG_SPOT,
  FLAG_WAVE,
  FLAG_WAVE_SPEED,
  PLANE_COLOR,
  PLANE_CURVE,
  PLANE_LIMIT,
  PLANE_MIN_TURN,
} from "./tuning";
import { useThing } from "./useThing";

const [X, Z] = FLAG_SPOT;
const GROUND = islandHeightAt(X, Z) - 0.15;

const POLE_HEIGHT = 16;
const FLAG_WIDTH = 8;
const FLAG_HEIGHT = 5;
const FLAG_COLUMNS = 16;
const FLAG_ROWS = 6;

// The case stands in front of the pole, a little to one side.
const CASE_OFFSET = [3.5, 0, 3];
const CASE_SIZE = [6, 2.6, 3.6]; // wide, tall, deep
const LID_HEIGHT = 0.7;
const LID_OPEN = 1.9; // radians the lid swings back

/**
 * @param {boolean} props.still - no waving and no planes (reduced motion)
 * @param {Function} props.onLand - called with x and z where a plane lands
 *   on the sea
 */
export default function FlagAndCase({ still = false, onLand }) {
  const clock = useThree((state) => state.clock);
  const lidRef = useRef();
  const [planes, setPlanes] = useState([]);
  const nextId = useRef(1);
  const lastWay = useRef(Math.random() * Math.PI * 2);
  const openUntil = useRef(-1);

  const looks = useMemo(() => {
    const flag = createFlagTexture();
    const patch = createPatchTexture();
    return {
      flag,
      patch,
      cloth: new THREE.MeshStandardMaterial({
        map: flag,
        roughness: 0.9,
        side: THREE.DoubleSide,
      }),
      pole: new THREE.MeshStandardMaterial({
        color: "#C9CED6",
        roughness: 0.4,
        metalness: 0.7,
      }),
      shell: new THREE.MeshStandardMaterial({
        color: CASE_COLOR,
        roughness: 0.7,
        flatShading: true,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: CASE_TRIM_COLOR,
        roughness: 0.4,
        metalness: 0.7,
      }),
      painted: new THREE.MeshStandardMaterial({
        map: patch,
        transparent: true,
        roughness: 0.7,
      }),
      // A little light of its own, so it shows against the night.
      paper: new THREE.MeshStandardMaterial({
        color: PLANE_COLOR,
        emissive: PLANE_COLOR,
        emissiveIntensity: 0.25,
        roughness: 0.9,
        flatShading: true,
        side: THREE.DoubleSide,
      }),
    };
  }, []);

  const cloth = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(
      FLAG_WIDTH,
      FLAG_HEIGHT,
      FLAG_COLUMNS,
      FLAG_ROWS,
    );
    // Its left edge on the pole.
    geometry.translate(FLAG_WIDTH / 2, 0, 0);
    return geometry;
  }, []);
  const plane = useMemo(() => createPlaneGeometry(), []);

  useEffect(
    () => () => {
      cloth.dispose();
      plane.dispose();
      for (const look of Object.values(looks)) look.dispose();
    },
    [cloth, plane, looks],
  );

  function throwPlane() {
    if (still) return;
    const now = clock.elapsedTime;
    openUntil.current = now + CASE_OPEN_TIME;

    // Anywhere round the compass, except close to the way the last one went.
    const least = THREE.MathUtils.degToRad(PLANE_MIN_TURN);
    lastWay.current += least + Math.random() * (Math.PI * 2 - 2 * least);

    const id = nextId.current++;
    const flight = {
      id,
      born: now,
      from: [X + CASE_OFFSET[0], GROUND + CASE_SIZE[1] + 1.2, Z + CASE_OFFSET[2]],
      heading: lastWay.current,
      curve: (Math.random() * 2 - 1) * PLANE_CURVE,
      weaveSpeed: 0.7 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 0.4,
    };
    // The oldest gives up its place when there are too many.
    setPlanes((list) => [...list, flight].slice(-PLANE_LIMIT));
  }

  function remove(id) {
    setPlanes((list) => list.filter((one) => one.id !== id));
  }

  const [hovered, handlers] = useThing({
    onClick: throwPlane,
    onOpen: () => openModal("resume"),
  });

  useFrame(({ clock: { elapsedTime: now } }, delta) => {
    // The cloth ripples outward from the pole, more toward its free end.
    if (!still) {
      const spots = cloth.attributes.position;
      for (let i = 0; i < spots.count; i++) {
        const along = spots.getX(i) / FLAG_WIDTH;
        const wave =
          Math.sin(along * 7 - now * FLAG_WAVE_SPEED + spots.getY(i) * 0.5) +
          0.5 * Math.sin(along * 13 - now * FLAG_WAVE_SPEED * 1.7);
        spots.setZ(i, wave * FLAG_WAVE * along);
      }
      spots.needsUpdate = true;
      cloth.computeVertexNormals();
    }

    // The lid swings up while the case is open and falls shut after.
    const lid = lidRef.current;
    if (lid) {
      const wanted = now < openUntil.current ? -LID_OPEN : 0;
      lid.rotation.x += (wanted - lid.rotation.x) * (1 - Math.exp(-delta * 9));
    }
  });

  const [wide, tall, deep] = CASE_SIZE;

  return (
    <>
      <group position={[X, GROUND, Z]}>
        <group {...handlers}>
          {/* The pole and the flag. */}
          <mesh material={looks.pole} position={[0, POLE_HEIGHT / 2, 0]}>
            <cylinderGeometry args={[0.16, 0.2, POLE_HEIGHT, 8]} />
          </mesh>
          <mesh material={looks.pole} position={[0, POLE_HEIGHT + 0.25, 0]}>
            <sphereGeometry args={[0.36, 10, 8]} />
          </mesh>
          <mesh
            geometry={cloth}
            material={looks.cloth}
            position={[0.16, POLE_HEIGHT - FLAG_HEIGHT / 2 - 0.3, 0]}
          />

          {/* The flight case, the patch on its front. */}
          <group position={CASE_OFFSET} rotation={[0, -0.3, 0]}>
            <mesh material={looks.shell} position={[0, tall / 2, 0]}>
              <boxGeometry args={[wide, tall, deep]} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                material={looks.trim}
                position={[side * (wide / 2 - 0.25), tall / 2, 0]}
              >
                <boxGeometry args={[0.5, tall + 0.08, deep + 0.08]} />
              </mesh>
            ))}
            <mesh material={looks.painted} position={[0, tall / 2, deep / 2 + 0.03]}>
              <circleGeometry args={[0.95, 24]} />
            </mesh>

            {/* The lid, hinged along the back. */}
            <group ref={lidRef} position={[0, tall, -deep / 2]}>
              <mesh material={looks.shell} position={[0, LID_HEIGHT / 2, deep / 2]}>
                <boxGeometry args={[wide, LID_HEIGHT, deep]} />
              </mesh>
              <mesh material={looks.trim} position={[0, LID_HEIGHT / 2, deep + 0.02]}>
                <boxGeometry args={[1.1, 0.4, 0.12]} />
              </mesh>
            </group>
          </group>
        </group>

        {hovered && (
          <Hint position={[0, POLE_HEIGHT + 3.5, 0]}>
            {still
              ? "Resume · double-click to open"
              : "Resume · click to throw a paper plane, double-click to open"}
          </Hint>
        )}
      </group>

      {planes.map((flight) => (
        <PaperPlane
          key={flight.id}
          flight={flight}
          geometry={plane}
          material={looks.paper}
          onLand={onLand}
          onGone={remove}
        />
      ))}
    </>
  );
}
