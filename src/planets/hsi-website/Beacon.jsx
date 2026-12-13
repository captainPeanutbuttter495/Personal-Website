// src/planets/hsi-website/Beacon.jsx
// One light on the map: a ring on the ground, a thin column and a ball at
// its top, like a pin. It flares when the map's state says so: the column
// grows, the ball swells and a ring goes out along the ground. Used for the
// campuses and, larger, for the hub.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { shared } from "./shared";
import {
  CLICK_SLOP,
  FLARE_GAIN,
  FLARE_STRETCH,
  FLARE_TIME,
  HOVER_GAIN,
} from "./tuning";

/**
 * @param {number} props.x, props.z - where it stands
 * @param {number} props.height - of the column
 * @param {number} props.beamRadius, props.headRadius, props.baseRadius
 * @param {number} props.hitRadius - of the unseen column that takes the pointer
 * @param {Array} props.colors - [on dark, on light]
 * @param {number} props.glow - how much brighter than other lights, on the dark ground
 * @param {Object} props.network - the map's state
 * @param {Function} props.flareAt - () => when it last flared
 * @param {Function} props.flarePower - () => how hard
 * @param {Function} props.onPick - called on a click
 * @param {Function} props.onHover - called with true or false as the pointer comes and goes
 */
export default function Beacon({
  x,
  z,
  height,
  beamRadius,
  headRadius,
  baseRadius,
  hitRadius,
  colors,
  glow = 1,
  network,
  flareAt,
  flarePower,
  onPick,
  onHover,
  children,
}) {
  const beam = useRef();
  const head = useRef();
  const ping = useRef();
  const hovered = useRef(false);

  const dark = useMemo(() => new THREE.Color(colors[0]), [colors]);
  const light = useMemo(() => new THREE.Color(colors[1]), [colors]);

  // One material for the column, ball and ring, and one for the ring that
  // goes out on a flare, which fades by itself.
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ transparent: true }),
    [],
  );
  const pingMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  useEffect(
    () => () => {
      material.dispose();
      pingMaterial.dispose();
    },
    [material, pingMaterial],
  );

  // The pointer is put back if the page is left with it on a light.
  useEffect(
    () => () => {
      if (hovered.current) document.body.style.cursor = "default";
    },
    [],
  );

  useFrame(() => {
    const blend = shared.uBlend.value;
    const age = network.time - flareAt();
    const left = age >= 0 && age < FLARE_TIME ? 1 - age / FLARE_TIME : 0; // 1 falling to 0
    const flare = flarePower() * left * left;

    // On the dark ground a flare is brighter. On parchment brighter would
    // only be paler, so there it shows as size alone.
    const gain =
      1 + (FLARE_GAIN * flare + (hovered.current ? HOVER_GAIN : 0)) * (1 - blend);
    // Its own extra brightness goes as the ground turns light, like the rest.
    const own = shared.uGlow.value * (1 + (glow - 1) * (1 - blend));
    material.color.lerpColors(dark, light, blend).multiplyScalar(own * gain);
    pingMaterial.color.lerpColors(dark, light, blend).multiplyScalar(own);

    const stretch = 1 + FLARE_STRETCH * Math.min(flare, 1.5);
    beam.current.scale.y = stretch;
    beam.current.position.y = (height * stretch) / 2;
    head.current.position.y = height * stretch;
    head.current.scale.setScalar(
      1 + 0.8 * Math.min(flare, 1.5) + (hovered.current ? 0.3 : 0),
    );

    ping.current.visible = left > 0;
    ping.current.scale.setScalar(1 + 4.5 * (1 - left) * Math.min(flarePower(), 1.5));
    pingMaterial.opacity = 0.85 * left;
  });

  return (
    <group position={[x, 0, z]}>
      <mesh ref={beam} material={material}>
        <cylinderGeometry args={[beamRadius, beamRadius, height, 10, 1, true]} />
      </mesh>
      <mesh ref={head} material={material}>
        <sphereGeometry args={[headRadius, 20, 14]} />
      </mesh>

      {/* The ring it stands in, and the ring that goes out on a flare. */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.05} material={material}>
        <ringGeometry args={[baseRadius * 0.72, baseRadius, 40]} />
      </mesh>
      <mesh ref={ping} rotation-x={-Math.PI / 2} position-y={0.08} material={pingMaterial}>
        <ringGeometry args={[baseRadius * 0.86, baseRadius, 40]} />
      </mesh>

      {/* The light itself is thin, so this unseen column takes the pointer. */}
      <mesh
        visible={false}
        position-y={(height + headRadius) / 2}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          onPick?.();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hovered.current = true;
          document.body.style.cursor = "pointer";
          onHover?.(true);
        }}
        onPointerOut={() => {
          hovered.current = false;
          document.body.style.cursor = "default";
          onHover?.(false);
        }}
      >
        <cylinderGeometry args={[hitRadius, hitRadius, height + headRadius, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {children}
    </group>
  );
}
