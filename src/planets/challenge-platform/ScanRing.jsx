// src/planets/challenge-platform/ScanRing.jsx
// The ring of light that sweeps a part when it is scanned: it starts as a
// point at one side, opens to go round the part's middle, and closes to a
// point at the other. Which way it travels is the scan's (yardState.js).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { NO_POINTER, SIGNAL_COLORS } from "./shared";
import { SCAN_MARGIN, SCAN_RING_WIDTH, SCAN_TIME } from "./tuning";

const FORWARD = new THREE.Vector3(0, 0, 1);

/** @param {Object} props.yard - the scene's state */
export default function ScanRing({ yard }) {
  const group = useRef();
  const edge = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    [],
  );
  // The faint sheet inside the ring, so that it reads as a plane passing
  // through the part.
  const sheet = useMemo(() => {
    const material = edge.clone();
    material.opacity = 0.05;
    return material;
  }, [edge]);

  useEffect(
    () => () => {
      edge.dispose();
      sheet.dispose();
    },
    [edge, sheet],
  );

  useFrame(() => {
    const { scan } = yard;
    group.current.visible = Boolean(scan);
    if (!scan) return;

    const place = yard.scanPlace();
    const gone = (yard.time - scan.at) / SCAN_TIME;
    // As wide as the part is where the ring has got to.
    const wide = Math.sqrt(Math.max(scan.radius * scan.radius - place * place, 0));
    const reach = wide * SCAN_MARGIN + 0.12;

    group.current.position.copy(scan.centre).addScaledVector(scan.axis, place);
    group.current.quaternion.setFromUnitVectors(FORWARD, scan.axis);
    group.current.scale.set(reach, reach, 1);

    const power = Math.min(1, gone * 6, (1 - gone) * 6);
    edge.color.copy(SIGNAL_COLORS[scan.tint]).multiplyScalar(1.8 * power);
    sheet.color.copy(SIGNAL_COLORS[scan.tint]).multiplyScalar(power);
  });

  return (
    <group ref={group} visible={false}>
      <mesh material={edge} raycast={NO_POINTER}>
        <ringGeometry args={[1 - SCAN_RING_WIDTH, 1, 96]} />
      </mesh>
      <mesh material={sheet} raycast={NO_POINTER}>
        <circleGeometry args={[1 - SCAN_RING_WIDTH, 64]} />
      </mesh>
    </group>
  );
}
