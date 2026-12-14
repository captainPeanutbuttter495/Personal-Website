// src/planets/challenge-platform/DatabaseBay.jsx
// The database bay: a drum whose skin goes on a plate at a time. Its frame
// is always there; each plate is solid once it has been welded on, glowing
// for a while from the weld, and only an outline until then. A click on the
// bay sends a drone for the next plate.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import Part from "./Part";
import { PLATES_TOTAL } from "./layout";
import { bayShape, plateShape } from "./partShapes";
import { statusOf } from "./parts";
import { NO_POINTER } from "./shared";
import { BAY_HEIGHT, BAY_RADIUS, COLORS, PLATE_COOL_TIME } from "./tuning";
import { useShape } from "./useShape";

const PLATES = Array.from({ length: PLATES_TOTAL }, (_, n) => n);

/** Every plate's outline as one geometry, coloured plate by plate. */
function buildOutlines(plates) {
  const edges = plates.map((plate) => new THREE.EdgesGeometry(plate, 40));
  const counts = edges.map((edge) => edge.attributes.position.count);
  const total = counts.reduce((sum, count) => sum + count, 0);

  const position = new Float32Array(total * 3);
  const starts = [];
  let at = 0;
  edges.forEach((edge, n) => {
    starts.push(at);
    position.set(edge.attributes.position.array, at * 3);
    at += counts[n];
    edge.dispose();
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  const color = new THREE.BufferAttribute(new Float32Array(total * 3), 3);
  color.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("color", color);
  return { geometry, starts, counts };
}

const tone = new THREE.Color(); // scratch

/**
 * @param {Object} props.kit - the scene's materials
 * @param {Object} props.yard - the scene's state
 * @param {Function} props.onHover - called with "bay", or null
 * @param {Function} props.onPick - called with "bay" on a click
 */
export default function DatabaseBay({ kit, yard, onHover, onPick }) {
  const frame = useShape(bayShape);
  const meshes = useRef([]);

  const plates = useMemo(() => PLATES.map(plateShape), []);
  const outlines = useMemo(() => buildOutlines(plates), [plates]);
  // Each plate has plating of its own, so that each can glow by itself.
  const platings = useMemo(
    () => PLATES.map(() => kit.plating(COLORS.hull, { side: THREE.DoubleSide })),
    [kit],
  );
  const usual = useMemo(
    () => kit.line("building", false, { vertexColors: true, color: "#ffffff", opacity: 0.75 }),
    [kit],
  );
  const drawn = useMemo(
    () => kit.line("building", true, { vertexColors: true, color: "#ffffff", opacity: 1 }),
    [kit],
  );

  const amber = useMemo(() => new THREE.Color(COLORS.amber), []);
  const steel = useMemo(() => new THREE.Color(COLORS.steel).multiplyScalar(0.5), []);
  const hot = useMemo(() => new THREE.Color(COLORS.weld), []);

  useEffect(
    () => () => {
      plates.forEach((plate) => plate.dispose());
      outlines.geometry.dispose();
    },
    [plates, outlines],
  );

  useFrame(() => {
    const color = outlines.geometry.attributes.color;

    yard.plates.forEach((plate, n) => {
      const mesh = meshes.current[n];
      if (mesh) mesh.visible = plate.on;

      // A fresh plate glows from its weld, and cools.
      const age = yard.time - plate.at;
      const heat = plate.on && age < PLATE_COOL_TIME ? (1 - age / PLATE_COOL_TIME) ** 2 : 0;
      platings[n].emissive.copy(hot).multiplyScalar(heat * 1.6);

      tone.copy(plate.on ? amber : steel);
      if (heat > 0) tone.lerp(hot, heat).multiplyScalar(1 + heat * 1.5);
      const start = outlines.starts[n];
      for (let i = 0; i < outlines.counts[n]; i++) {
        color.setXYZ(start + i, tone.r, tone.g, tone.b);
      }
    });
    color.needsUpdate = true;
  });

  return (
    <>
      <Part
        id="bay"
        status={statusOf("bay")}
        shape={frame}
        kit={kit}
        yard={yard}
        hit={<cylinderGeometry args={[BAY_RADIUS + 0.3, BAY_RADIUS + 0.3, BAY_HEIGHT + 0.8, 20]} />}
        onHover={onHover}
        onPick={onPick}
      />

      {PLATES.map((n) => (
        <mesh
          key={n}
          ref={(mesh) => {
            meshes.current[n] = mesh;
          }}
          geometry={plates[n]}
          material={platings[n]}
          visible={yard.plates[n].on}
          raycast={NO_POINTER}
        />
      ))}

      <lineSegments geometry={outlines.geometry} material={usual} raycast={NO_POINTER} />
      <lineSegments geometry={outlines.geometry} material={drawn} raycast={NO_POINTER} />
    </>
  );
}
