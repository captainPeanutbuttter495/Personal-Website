// src/planets/coaching-dashboard/Scoreboard.jsx
// The board that hangs over the net: part scoreboard, part bedside monitor.
// It names the vital in view and gives its reading, with the rallies played
// and the highest heart rate so far. A click on it moves on to the next
// vital, which the ribbon round the court then draws.
import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { BOARD_FACE, BOARD_SIZE, BOARD_SPOT, CLICK_SLOP, COLORS } from "./tuning";
import { VITALS, vitalColor } from "./vitals";

const [WIDE, TALL, DEEP] = BOARD_SIZE;
const LEFT = -WIDE / 2 + 0.3;
const RIGHT = WIDE / 2 - 0.3;
const FLASH_TIME = 0.7; // seconds the frame stays bright after a click
const READ_EVERY = 200; // milliseconds between looks at the readings
const CABLE = 9; // how far up the cables go

/** What the board says now, as plain text. */
function readBoard(lab) {
  const vital = VITALS[lab.vital];
  const { value, unit } = vital.read(lab);
  return {
    label: vital.label.toUpperCase(),
    value,
    unit,
    color: vitalColor(lab.vital, lab),
    rallies: String(lab.rallies),
    peak: `${Math.round(lab.peakBpm)} bpm`,
  };
}

/** One side of the board. */
function Face({ shown }) {
  const quiet = { color: COLORS.slate, letterSpacing: 0.14, raycast: () => null };

  return (
    <group position-z={DEEP / 2 + 0.012}>
      <Text {...quiet} position={[LEFT, 0.62, 0]} fontSize={0.2} anchorX="left" anchorY="middle">
        {shown.label}
      </Text>
      <Text
        position={[LEFT, 0.02, 0]}
        fontSize={shown.value.length > 4 ? 0.56 : 0.8}
        anchorX="left"
        anchorY="middle"
        color={shown.color}
        raycast={() => null}
      >
        {shown.value}
      </Text>
      <Text {...quiet} position={[LEFT, -0.62, 0]} fontSize={0.17} anchorX="left" anchorY="middle" letterSpacing={0.04}>
        {shown.unit}
      </Text>

      <Text {...quiet} position={[RIGHT, 0.62, 0]} fontSize={0.15} anchorX="right" anchorY="middle">
        RALLIES
      </Text>
      <Text position={[RIGHT, 0.3, 0]} fontSize={0.4} anchorX="right" anchorY="middle" color={COLORS.text} raycast={() => null}>
        {shown.rallies}
      </Text>
      <Text {...quiet} position={[RIGHT, -0.14, 0]} fontSize={0.15} anchorX="right" anchorY="middle">
        PEAK
      </Text>
      <Text position={[RIGHT, -0.46, 0]} fontSize={0.3} anchorX="right" anchorY="middle" color={COLORS.heart} raycast={() => null}>
        {shown.peak}
      </Text>
    </group>
  );
}

/** @param {Object} props.lab - the scene's state */
export default function Scoreboard({ lab }) {
  const hovered = useRef(false);
  const [shown, setShown] = useState(() => readBoard(lab));

  const box = useMemo(() => new THREE.BoxGeometry(WIDE, TALL, DEEP), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(box), [box]);
  const frame = useMemo(() => new THREE.LineBasicMaterial(), []);
  const face = useMemo(
    () => new THREE.MeshBasicMaterial({ color: BOARD_FACE, transparent: true, opacity: 0.86 }),
    [],
  );
  const cable = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(COLORS.slate).multiplyScalar(0.35) }),
    [],
  );
  const tint = useMemo(() => new THREE.Color(), []);

  useEffect(
    () => () => {
      box.dispose();
      edges.dispose();
      frame.dispose();
      face.dispose();
      cable.dispose();
    },
    [box, edges, frame, face, cable],
  );
  useEffect(
    () => () => {
      if (hovered.current) document.body.style.cursor = "default";
    },
    [],
  );

  // The readings change every frame; the text is only redrawn when what it
  // says does.
  useEffect(() => {
    const timer = setInterval(() => {
      const next = readBoard(lab);
      setShown((last) =>
        Object.keys(next).every((key) => next[key] === last[key]) ? last : next,
      );
    }, READ_EVERY);
    return () => clearInterval(timer);
  }, [lab]);

  useFrame(() => {
    // The frame is in the vital's colour, brighter for a moment after a
    // click and under the pointer.
    const flash = Math.max(0, 1 - (lab.time - lab.boardAt) / FLASH_TIME);
    frame.color
      .copy(tint.set(vitalColor(lab.vital, lab)))
      .multiplyScalar(0.75 + 1.8 * flash * flash + (hovered.current ? 0.6 : 0));
  });

  return (
    <group position={BOARD_SPOT}>
      <mesh
        geometry={box}
        material={face}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          lab.switchVital();
          setShown(readBoard(lab));
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hovered.current = true;
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          hovered.current = false;
          document.body.style.cursor = "default";
        }}
      />
      <lineSegments geometry={edges} material={frame} raycast={() => null} />

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (WIDE / 2 - 0.5), TALL / 2 + CABLE / 2, 0]}
          material={cable}
          raycast={() => null}
        >
          <cylinderGeometry args={[0.012, 0.012, CABLE, 5]} />
        </mesh>
      ))}

      {/* The text waits for its font to load; the scene does not wait for
          it. The same on both sides. */}
      <Suspense fallback={null}>
        <Face shown={shown} />
        <group rotation-y={Math.PI}>
          <Face shown={shown} />
        </group>
      </Suspense>
    </group>
  );
}
