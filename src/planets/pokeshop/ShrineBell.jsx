// src/planets/pokeshop/ShrineBell.jsx
// The bell on the mound: a small roofed frame of red posts with a bronze
// bell hung in it. A click rings it. It swings a different way each time,
// and a ring of light spreads from it over the whole meadow (the ground, the
// grass, the fireflies, the birds, the beasts and the sky ribbon each answer
// it in their own file).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import Hint from "./Hint";
import { createSolidMaterial } from "./solidMaterial";
import { groundAt } from "./terrainShape";
import {
  BELL_COLOR,
  BELL_COOLDOWN,
  BELL_SPOT,
  BELL_SWING,
  BELL_SWING_TIME,
  BELL_WOOD_COLOR,
  CLICK_SLOP,
} from "./tuning";

const POST_HEIGHT = 4.2;
const HANG_FROM = 3.5; // height of the beam the bell hangs from

/**
 * @param {Object} props.meadow - see meadowState.js
 * @param {boolean} props.still - it cannot be rung (reduced motion)
 */
export default function ShrineBell({ meadow, still = false }) {
  const wood = useMemo(() => createSolidMaterial({ color: BELL_WOOD_COLOR }), []);
  const slate = useMemo(() => createSolidMaterial({ color: "#3A3550" }), []);
  const bronze = useMemo(
    () => createSolidMaterial({ color: BELL_COLOR, self: 0.35 }),
    [],
  );
  const roofShape = useMemo(
    () => new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4),
    [],
  );
  const hanging = useRef();
  const [hovered, setHovered] = useState(false);
  // How this ring swings: when it began, and how far along and across the frame.
  const swing = useMemo(() => ({ at: -Infinity, along: 0, across: 0 }), []);

  useEffect(
    () => () => {
      wood.dispose();
      slate.dispose();
      bronze.dispose();
      roofShape.dispose();
      document.body.style.cursor = "default";
    },
    [wood, slate, bronze, roofShape],
  );

  function ring() {
    if (still) return;
    const { time } = meadow;
    if (time - meadow.ring.at < BELL_COOLDOWN) return;
    meadow.ring.at = time;
    meadow.ring.count += 1;

    // Never the same swing twice: off to the other side from the last, and
    // more or less across the frame.
    swing.at = time;
    swing.along = (swing.along > 0 ? -1 : 1) * BELL_SWING * (0.7 + Math.random() * 0.3);
    swing.across = (Math.random() - 0.5) * BELL_SWING;
  }

  useFrame(() => {
    if (!hanging.current) return;
    const age = meadow.time - swing.at;
    const fading = age < BELL_SWING_TIME ? Math.exp((-age * 3.2) / BELL_SWING_TIME) : 0;
    hanging.current.rotation.z = swing.along * fading * Math.sin(age * 7);
    hanging.current.rotation.x = swing.across * fading * Math.sin(age * 7 + 1.2);
  });

  const ground = groundAt(BELL_SPOT[0], BELL_SPOT[1]);

  return (
    <group position={[BELL_SPOT[0], ground, BELL_SPOT[1]]}>
      {/* The frame. */}
      {[-1.3, 1.3].map((x) => (
        <mesh key={x} material={wood} position={[x, POST_HEIGHT / 2, 0]}>
          <boxGeometry args={[0.4, POST_HEIGHT, 0.4]} />
        </mesh>
      ))}
      <mesh material={wood} position={[0, POST_HEIGHT, 0]}>
        <boxGeometry args={[3.7, 0.4, 0.6]} />
      </mesh>
      <mesh material={wood} position={[0, HANG_FROM, 0]}>
        <boxGeometry args={[2.9, 0.26, 0.3]} />
      </mesh>
      <mesh
        geometry={roofShape}
        material={slate}
        position={[0, POST_HEIGHT + 0.75, 0]}
        scale={[4.8, 1.1, 2.4]}
      />

      {/* The bell, hung from the lower beam and swinging about it. */}
      <group ref={hanging} position={[0, HANG_FROM - 0.13, 0]}>
        <mesh material={slate} position={[0, -0.2, 0]}>
          <boxGeometry args={[0.1, 0.4, 0.1]} />
        </mesh>
        <mesh material={bronze} position={[0, -0.95, 0]}>
          <cylinderGeometry args={[0.4, 0.74, 1.1, 8]} />
        </mesh>
        <mesh material={bronze} position={[0, -1.56, 0]}>
          <cylinderGeometry args={[0.82, 0.82, 0.14, 8]} />
        </mesh>
        <mesh material={slate} position={[0, -1.75, 0]}>
          <boxGeometry args={[0.2, 0.26, 0.2]} />
        </mesh>
      </group>

      {/* The parts are thin, so this unseen box takes the pointer for them. */}
      <mesh
        visible={false}
        position={[0, 2.8, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          ring();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "default";
        }}
      >
        <boxGeometry args={[4.4, 5.6, 2.6]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      {hovered && <Hint position={[0, 7.4, 0]}>ring the bell</Hint>}
    </group>
  );
}
