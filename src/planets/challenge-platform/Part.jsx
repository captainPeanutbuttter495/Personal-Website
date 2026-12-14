// src/planets/challenge-platform/Part.jsx
// One thing on the station, drawn by how far along it is: a planned part is
// only its outline, one being built has its frame up as well, and a built
// one has its plating and its lights. Every part is also drawn a second
// time as the lines of the blueprint, which show wherever the wipe has
// passed. Pointing at a part names it and brightens its lines; a click is
// passed up to the scene, which decides what the click does.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { lineColor } from "./kit";
import { boundsOf } from "./layout";
import { NO_POINTER, SIGNAL_COLORS } from "./shared";
import { CLICK_SLOP, FLARE_TIME, HOVER_BOOST } from "./tuning";

/**
 * @param {string} [props.id] - what the part is called in the state; a part
 *   with no id is only scenery, and takes no pointer
 * @param {string} props.status - "built", "building", "planned" or "launched"
 * @param {Object} props.shape - its geometries, from partShapes.js
 * @param {Object} props.kit - the scene's materials
 * @param {Object} props.yard - the scene's state
 * @param {boolean} [props.dark] - plated in the darker metal
 * @param {string} [props.lines] - draw its lines as another status would
 * @param {ReactNode} [props.hit] - the geometry the pointer has to be on, in
 *   place of a ball round the part
 * @param {Array} [props.hitAt] - where that geometry is; the part's middle
 *   if not given
 * @param {Function} [props.onHover] - called with the id, or null
 * @param {Function} [props.onPick] - called with the id on a click
 */
export default function Part({
  id,
  status,
  shape,
  kit,
  yard,
  dark = false,
  lines = status,
  hit,
  hitAt,
  onHover,
  onPick,
}) {
  const hovered = useRef(false);
  const usual = useMemo(() => kit.line(lines, false), [kit, lines]);
  const drawn = useMemo(() => kit.line(lines, true), [kit, lines]);
  const own = useMemo(() => new THREE.Color(lineColor(lines)), [lines]);
  const bounds = useMemo(() => (id ? boundsOf(id) : null), [id]);

  const solid = status === "built" || status === "launched";
  const framed = solid || status === "building";
  const plating = dark ? kit.dark : kit.hull;

  useEffect(
    () => () => {
      if (hovered.current) document.body.style.cursor = "default";
    },
    [],
  );

  useFrame(() => {
    if (!id) return;
    const age = yard.time - (yard.flareAt[id] ?? -Infinity);
    const left = age >= 0 && age < FLARE_TIME ? 1 - age / FLARE_TIME : 0;
    const flare = (yard.flarePower[id] ?? 0) * left * left;
    const tint = yard.flareTint[id] ?? -1;
    const boost = (hovered.current ? HOVER_BOOST : 0) + 1.7 * flare;

    for (const material of [usual, drawn]) {
      material.opacity = Math.min(1, material.userData.strength + 0.55 * boost);
      material.color.copy(own);
      // A scan or an entry lights it in its own colour for a moment.
      if (tint >= 0 && flare > 0.01) material.color.lerp(SIGNAL_COLORS[tint], Math.min(1, flare * 1.6));
      material.color.multiplyScalar(1 + boost);
    }
  });

  return (
    <>
      {framed && shape.frame && (
        <mesh geometry={shape.frame} material={kit.dark} raycast={NO_POINTER} />
      )}
      {solid && shape.hull && (
        <mesh geometry={shape.hull} material={plating} raycast={NO_POINTER} />
      )}
      {solid && shape.windows && (
        <mesh geometry={shape.windows} material={kit.window} raycast={NO_POINTER} />
      )}
      {solid && shape.lamps && (
        <mesh geometry={shape.lamps} material={kit.lamp} raycast={NO_POINTER} />
      )}
      {solid && shape.blinkers && (
        <mesh geometry={shape.blinkers} material={kit.blinker} raycast={NO_POINTER} />
      )}

      {shape.lines && (
        <>
          <lineSegments geometry={shape.lines} material={usual} raycast={NO_POINTER} />
          <lineSegments geometry={shape.lines} material={drawn} raycast={NO_POINTER} />
        </>
      )}

      {/* Lines are hard to point at, so this unseen shape takes the pointer. */}
      {id && bounds && (
        <mesh
          visible={false}
          position={hitAt ?? bounds.centre}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
            onPick?.(id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            hovered.current = true;
            document.body.style.cursor = "pointer";
            onHover?.(id);
          }}
          onPointerOut={() => {
            hovered.current = false;
            document.body.style.cursor = "default";
            onHover?.(null);
          }}
        >
          {hit ?? <sphereGeometry args={[bounds.radius, 14, 10]} />}
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}
    </>
  );
}
