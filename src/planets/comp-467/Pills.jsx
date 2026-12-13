// src/planets/comp-467/Pills.jsx
// The red pill and the blue pill, floating in front of the block. Red shows
// the scene as code; blue puts everything back.
import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";

import fontUrl from "./ShareTechMono-Regular.ttf";
import {
  BLUE_PILL_COLOR,
  BLUE_PILL_LABEL,
  CLICK_SLOP,
  PILL_BOB,
  PILL_FORWARD,
  PILL_GLOW,
  PILL_HEIGHT,
  PILL_HOVER_GLOW,
  PILL_LABEL_SIZE,
  PILL_LENGTH,
  PILL_RADIUS,
  PILL_SPIN_SPEED,
  PILL_SPREAD,
  RED_PILL_COLOR,
  RED_PILL_LABEL,
} from "./tuning";

// Leans a pill over, so it does not stand bolt upright.
const LEAN = [0, 0, Math.PI / 3];
const LABEL_DROP = PILL_RADIUS + PILL_LENGTH / 2 + 0.55;

function Pill({ color, label, side, phase, still, onTake }) {
  const bodyRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    if (still || !bodyRef.current) return;
    const now = clock.elapsedTime;
    bodyRef.current.position.y = Math.sin(now * 1.2 + phase) * PILL_BOB;
    bodyRef.current.rotation.y = now * PILL_SPIN_SPEED + phase;
  });

  return (
    <group position={[side * PILL_SPREAD, PILL_HEIGHT, PILL_FORWARD]}>
      <group ref={bodyRef} scale={hovered ? 1.15 : 1}>
        <mesh
          rotation={LEAN}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
            onTake();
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
          <capsuleGeometry args={[PILL_RADIUS, PILL_LENGTH, 8, 20]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered ? PILL_HOVER_GLOW : PILL_GLOW}
            roughness={0.25}
            metalness={0.1}
          />
        </mesh>
      </group>

      {/* The label waits for the font to load; the pill does not wait for
          the label. */}
      <Suspense fallback={null}>
        <Text
          font={fontUrl}
          position={[0, -LABEL_DROP, 0]}
          fontSize={PILL_LABEL_SIZE}
          color={color}
          fillOpacity={hovered ? 1 : 0.7}
          anchorX="center"
          anchorY="top"
          outlineWidth={0.03}
          outlineColor="black"
        >
          {label}
        </Text>
      </Suspense>
    </group>
  );
}

/**
 * @param {boolean} props.still - no bobbing or spinning (reduced motion)
 * @param {Function} props.onRed - the red pill was clicked
 * @param {Function} props.onBlue - the blue pill was clicked
 */
export default function Pills({ still, onRed, onBlue }) {
  useEffect(() => () => (document.body.style.cursor = "default"), []);

  return (
    <>
      <Pill
        color={RED_PILL_COLOR}
        label={RED_PILL_LABEL}
        side={-1}
        phase={0}
        still={still}
        onTake={onRed}
      />
      <Pill
        color={BLUE_PILL_COLOR}
        label={BLUE_PILL_LABEL}
        side={1}
        phase={2.1}
        still={still}
        onTake={onBlue}
      />
    </>
  );
}
