// src/planets/hsi-website/Hub.jsx
// CSUN, in Northridge: the hub of the network. A taller light in the Hub's
// cherry red, with slow rings going out over the ground from it and its
// name beside it, out over the sea. A click on it launches a challenge: a wave crosses the map
// and every campus answers.
import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import Beacon from "./Beacon";
import { HUB } from "./campuses";
import { shared } from "./shared";
import {
  BRAND,
  HUB_BASE_RADIUS,
  HUB_BEAM_RADIUS,
  HUB_GLOW,
  HUB_HEAD_RADIUS,
  HUB_HEIGHT,
  HUB_HIT_RADIUS,
  HUB_LABEL,
  HUB_LABEL_COLORS,
  HUB_LABEL_OFFSET,
  HUB_LABEL_SIZE,
  HUB_RING_REACH,
  HUB_RING_TIME,
  HUB_RINGS,
  KIND_COLORS,
} from "./tuning";

const RINGS = Array.from({ length: HUB_RINGS }, (_, i) => i);

/**
 * @param {Object} props.network - the map's state
 * @param {boolean} props.light - true on the light ground
 * @param {Function} props.onLaunch - called when it is clicked
 * @param {Function} props.onHover - called with true or false as the pointer comes and goes
 */
export default function Hub({ network, light, onLaunch, onHover }) {
  const rings = useRef([]);
  const dark = useMemo(() => new THREE.Color(KIND_COLORS.hub[0]), []);
  const pale = useMemo(() => new THREE.Color(KIND_COLORS.hub[1]), []);

  const ringMaterials = useMemo(
    () =>
      RINGS.map(
        () =>
          new THREE.MeshBasicMaterial({
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
      ),
    [],
  );
  useEffect(
    () => () => ringMaterials.forEach((material) => material.dispose()),
    [ringMaterials],
  );

  useFrame(() => {
    RINGS.forEach((i) => {
      // Each ring is a share of the way out; they follow one another. With
      // motion kept down they stay where they are.
      const gone = network.still
        ? (i + 0.5) / HUB_RINGS
        : (network.time / HUB_RING_TIME + i / HUB_RINGS) % 1;
      const ring = rings.current[i];
      if (!ring) return;
      ring.scale.setScalar(1 + gone * (HUB_RING_REACH - 1));
      ringMaterials[i].opacity = 0.7 * (1 - gone) ** 1.6;
      ringMaterials[i].color
        .lerpColors(dark, pale, shared.uBlend.value)
        .multiplyScalar(
          shared.uGlow.value * (1 + (HUB_GLOW - 1) * (1 - shared.uBlend.value)),
        );
    });
  });

  return (
    <Beacon
      x={HUB.x}
      z={HUB.z}
      height={HUB_HEIGHT}
      beamRadius={HUB_BEAM_RADIUS}
      headRadius={HUB_HEAD_RADIUS}
      baseRadius={HUB_BASE_RADIUS}
      hitRadius={HUB_HIT_RADIUS}
      colors={KIND_COLORS.hub}
      glow={HUB_GLOW}
      network={network}
      flareAt={() => network.hubFlareAt}
      flarePower={() => network.hubFlarePower}
      onPick={() => {
        network.launchChallenge();
        onLaunch?.();
      }}
      onHover={onHover}
    >
      {RINGS.map((i) => (
        <mesh
          key={i}
          ref={(mesh) => (rings.current[i] = mesh)}
          rotation-x={-Math.PI / 2}
          position-y={0.03}
          material={ringMaterials[i]}
        >
          <ringGeometry args={[0.93, 1, 64]} />
        </mesh>
      ))}

      {/* The name waits for its font to load; the scene does not wait for
          it. The pointer passes through it. */}
      <Suspense fallback={null}>
        <Billboard position={HUB_LABEL_OFFSET}>
          <Text
            fontSize={HUB_LABEL_SIZE}
            color={HUB_LABEL_COLORS[light ? 1 : 0]}
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.12}
            outlineWidth={HUB_LABEL_SIZE * 0.06}
            outlineColor={light ? BRAND.parchment : BRAND.onyx}
            raycast={() => null}
          >
            {HUB_LABEL}
          </Text>
        </Billboard>
      </Suspense>
    </Beacon>
  );
}
