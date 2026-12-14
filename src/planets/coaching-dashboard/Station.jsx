// src/planets/coaching-dashboard/Station.jsx
// One station of the data path, hovering beside the court: a small shape
// drawn in lines of light (a phone, a stack of discs, a screen with a chart
// on it, a pair of cubes), its name under it, and a thread down to a ring
// on the floor. It flares when a reading arrives. Pointing at it names it;
// a click sends a pulse on to the next station.
import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  CLICK_SLOP,
  COLORS,
  STATION_BOB,
  STATION_COLORS,
  STATION_FLARE_TIME,
  STATION_HIT_RADIUS,
  STATION_LABEL_SIZE,
  STATION_SIZE,
  STATION_SPOTS,
} from "./tuning";

/** A box's edges, moved and turned: [size, place, turn]. */
function boxEdges([width, height, depth], place = [0, 0, 0], turn = [0, 0, 0]) {
  const box = new THREE.BoxGeometry(width, height, depth);
  const edges = new THREE.EdgesGeometry(box);
  box.dispose();
  edges.rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]);
  edges.translate(...place);
  return edges;
}

function discEdges(radius, height, y) {
  const disc = new THREE.CylinderGeometry(radius, radius, height, 28, 1);
  // Only the two rims and a few uprights, not every facet's edge.
  const edges = new THREE.EdgesGeometry(disc, 30);
  disc.dispose();
  edges.translate(0, y, 0);
  return edges;
}

/* The shapes: each a list of line geometries, about one metre across. */
const SHAPES = {
  // A phone: its body, its screen, and three rows on the screen.
  phone: () => [
    boxEdges([0.6, 1.1, 0.07]),
    boxEdges([0.48, 0.86, 0.001], [0, 0.03, 0.04]),
    boxEdges([0.32, 0.001, 0.001], [0, 0.22, 0.045]),
    boxEdges([0.32, 0.001, 0.001], [0, 0.03, 0.045]),
    boxEdges([0.2, 0.001, 0.001], [-0.06, -0.16, 0.045]),
  ],
  // A store of records: three discs, one on another.
  stack: () => [discEdges(0.52, 0.2, 0.32), discEdges(0.52, 0.2, 0), discEdges(0.52, 0.2, -0.32)],
  // A screen on a stand, with four bars of a chart on it.
  screen: () => [
    boxEdges([1.6, 0.96, 0.05], [0, 0.08, 0]),
    boxEdges([0.16, 0.24, 0.001], [-0.5, -0.18, 0.03]),
    boxEdges([0.16, 0.46, 0.001], [-0.17, -0.07, 0.03]),
    boxEdges([0.16, 0.34, 0.001], [0.17, -0.13, 0.03]),
    boxEdges([0.16, 0.58, 0.001], [0.5, -0.01, 0.03]),
    boxEdges([0.08, 0.2, 0.05], [0, -0.5, 0]),
    boxEdges([0.5, 0.03, 0.2], [0, -0.6, 0]),
  ],
  // A platform still being joined on: a cube with another inside it.
  cubes: () => [boxEdges([0.9, 0.9, 0.9]), boxEdges([0.46, 0.46, 0.46], [0, 0, 0], [0.6, 0.6, 0])],
};

const SHAPE_BY_ID = {
  phone: "phone",
  store: "stack",
  dashboard: "screen",
  boracle: "cubes",
};

/**
 * @param {Object} props.station - an entry of STATIONS
 * @param {number} props.index - its place in that list
 * @param {Object} props.lab - the scene's state
 * @param {Function} props.onHover - called with the station's id, or null
 * @param {Function} props.onPick - called with its id on a click
 */
export default function Station({ station, index, lab, onHover, onPick }) {
  const group = useRef();
  const shape = useRef();
  const hovered = useRef(false);
  const spot = STATION_SPOTS[station.id];

  const parts = useMemo(() => SHAPES[SHAPE_BY_ID[station.id]](), [station.id]);
  const color = useMemo(() => new THREE.Color(STATION_COLORS[station.id]), [station.id]);
  const lines = useMemo(() => new THREE.LineBasicMaterial({ transparent: true }), []);
  const quiet = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: STATION_COLORS[station.id],
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [station.id],
  );

  useEffect(() => () => parts.forEach((part) => part.dispose()), [parts]);
  useEffect(
    () => () => {
      lines.dispose();
      quiet.dispose();
    },
    [lines, quiet],
  );
  useEffect(
    () => () => {
      if (hovered.current) document.body.style.cursor = "default";
    },
    [],
  );

  useFrame(() => {
    const { time } = lab;
    const age = time - (lab.stationAt[station.id] ?? -Infinity);
    const left = age >= 0 && age < STATION_FLARE_TIME ? 1 - age / STATION_FLARE_TIME : 0;
    const flare = (lab.stationPower[station.id] ?? 0) * left * left;

    // A planned station is drawn fainter than the ones in use.
    const base = station.planned ? 0.5 : 0.95;
    lines.color.copy(color).multiplyScalar(base + 2.2 * flare + (hovered.current ? 0.7 : 0));
    lines.opacity = station.planned ? 0.75 : 1;

    const bob = lab.still ? 0 : STATION_BOB * Math.sin(time * 0.8 + index * 1.7);
    group.current.position.y = spot[1] + bob;
    shape.current.scale.setScalar(STATION_SIZE * (1 + 0.22 * Math.min(flare, 1.3)));
    if (!lab.still) {
      // Each turns a little to and fro; the planned one turns right round.
      shape.current.rotation.y = station.planned
        ? time * 0.35
        : 0.3 * Math.sin(time * 0.5 + index * 2.1);
    }
  });

  return (
    <>
      <group ref={group} position={spot}>
        <group ref={shape}>
          {parts.map((part, i) => (
            <lineSegments key={i} geometry={part} material={lines} raycast={() => null} />
          ))}
        </group>

        {/* The name waits for its font to load; the scene does not wait for
            it. The pointer passes through it. */}
        <Suspense fallback={null}>
          <Billboard position={[0, -1.05 * STATION_SIZE, 0]}>
            <Text
              fontSize={STATION_LABEL_SIZE}
              color={station.planned ? COLORS.slate : COLORS.text}
              anchorX="center"
              anchorY="middle"
              letterSpacing={0.06}
              outlineWidth={STATION_LABEL_SIZE * 0.08}
              outlineColor={COLORS.ground}
              raycast={() => null}
            >
              {station.planned ? `${station.name} (planned)` : station.name}
            </Text>
          </Billboard>
        </Suspense>

        {/* The shape is lines, which are hard to point at, so this unseen
            ball takes the pointer. */}
        <mesh
          visible={false}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
            lab.nudge(station.id);
            onPick?.(station.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            hovered.current = true;
            document.body.style.cursor = "pointer";
            onHover?.(station.id);
          }}
          onPointerOut={() => {
            hovered.current = false;
            document.body.style.cursor = "default";
            onHover?.(null);
          }}
        >
          <sphereGeometry args={[STATION_HIT_RADIUS, 12, 8]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      </group>

      {/* The thread down to the floor and the ring it ends in, so the
          station is seen to stand over a place. */}
      <mesh position={[spot[0], (spot[1] - 1.5) / 2, spot[2]]} material={quiet} raycast={() => null}>
        <cylinderGeometry args={[0.008, 0.008, Math.max(0.1, spot[1] - 1.5), 5]} />
      </mesh>
      <mesh
        position={[spot[0], 0.02, spot[2]]}
        rotation-x={-Math.PI / 2}
        material={quiet}
        raycast={() => null}
      >
        <ringGeometry args={[0.4, 0.46, 40]} />
      </mesh>
    </>
  );
}
