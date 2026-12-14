// src/planets/challenge-platform/Blueprint.jsx
// What the drawing has that the solid station has not: a drafting grid
// behind it, a label on every part, and, while the change is crossing the
// station, a frame of light at its edge. The grid and the labels show only
// where the wipe has passed.
import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { SHIPS, boundsOf, portDirection, portSpot, shipSpot, socketSpot } from "./layout";
import { PARTS, ROLES, SOCKET_NAMES, STATUS } from "./parts";
import { NO_POINTER } from "./shared";
import {
  BAY_HEIGHT,
  COLORS,
  GRID_BACK,
  GRID_OPACITY,
  GRID_SIZE,
  GRID_STEP,
  LABEL_SIZE,
  SOCKET_RING_RADIUS,
  WIPE_FRAME,
  WIPE_REACH,
} from "./tuning";

const FORWARD = new THREE.Vector3(0, 0, 1);

/* ---------------- the labels ---------------- */

// How far from its part's middle each part's label stands.
const LABEL_OFFSET = {
  office: [0, 3, 0],
  hub: [3.4, 2.9, 3.4],
  gate: [0, 3.8, 0],
  sockets: [0, SOCKET_RING_RADIUS + 2.1, 0],
  bay: [0, BAY_HEIGHT / 2 + 1.5, 0],
  shell: [0, -1.9, 0],
  cargo: [0, 2.5, 0],
};

function buildLabels() {
  const labels = PARTS.map((part) => {
    const { centre } = boundsOf(part.id);
    const [x, y, z] = LABEL_OFFSET[part.id] ?? [0, 2, 0];
    return {
      key: part.id,
      spot: centre.clone().add(new THREE.Vector3(x, y, z)),
      text: part.name.toUpperCase(),
      note: `${part.stands} · ${STATUS[part.status].label.toLowerCase()}`,
      color: part.status === "planned" ? COLORS.steelPale : COLORS.amberPale,
      size: LABEL_SIZE,
    };
  });

  Object.entries(SOCKET_NAMES).forEach(([which, name]) => {
    const spot = socketSpot(Number(which));
    labels.push({
      key: `socket-${which}`,
      // Out from the hub, past the socket.
      spot: spot.clone().multiplyScalar(1 + 1.5 / spot.length()).add(new THREE.Vector3(1.9, 0, 0)),
      text: name,
      color: COLORS.amberPale,
      size: LABEL_SIZE * 0.72,
    });
  });

  ROLES.forEach((role, i) => {
    labels.push({
      key: `port-${role.id}`,
      spot: portSpot(i, 1).add(portDirection(i).multiplyScalar(1.3)).add(new THREE.Vector3(0, -0.9, 0)),
      text: role.name,
      color: COLORS.steelPale,
      size: LABEL_SIZE * 0.72,
    });
  });

  SHIPS.forEach((planet, i) => {
    labels.push({
      key: `ship-${i}`,
      spot: shipSpot(i).add(new THREE.Vector3(0, -0.95, 0)),
      text: planet.label,
      color: planet.color,
      size: LABEL_SIZE * 0.6,
      width: 3.6,
    });
  });

  return labels;
}

function Label({ label, yard }) {
  const group = useRef();

  useFrame(() => {
    group.current.visible = yard.isDrawn(label.spot);
  });

  return (
    <group ref={group} position={label.spot} visible={false}>
      <Billboard>
        <Text
          fontSize={label.size}
          color={label.color}
          anchorX="center"
          anchorY="bottom"
          textAlign="center"
          maxWidth={label.width}
          letterSpacing={0.08}
          outlineWidth={label.size * 0.07}
          outlineColor={COLORS.ground}
          raycast={NO_POINTER}
        >
          {label.text}
        </Text>
        {label.note && (
          <Text
            position={[0, -label.size * 0.22, 0]}
            fontSize={label.size * 0.6}
            color={COLORS.steel}
            anchorX="center"
            anchorY="top"
            letterSpacing={0.04}
            outlineWidth={label.size * 0.05}
            outlineColor={COLORS.ground}
            raycast={NO_POINTER}
          >
            {label.note}
          </Text>
        )}
      </Billboard>
    </group>
  );
}

/* ---------------- the grid ---------------- */

function buildGrid() {
  const [wide, high] = GRID_SIZE;
  const points = [];
  for (let x = -wide / 2; x <= wide / 2 + 0.001; x += GRID_STEP) {
    points.push(x, -high / 2, GRID_BACK, x, high / 2, GRID_BACK);
  }
  for (let y = -high / 2; y <= high / 2 + 0.001; y += GRID_STEP) {
    points.push(-wide / 2, y, GRID_BACK, wide / 2, y, GRID_BACK);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return geometry;
}

/* ---------------- the frame at the wipe's edge ---------------- */

function buildFrame() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(COLORS.steel) },
      uPower: { value: 0 },
      uSize: { value: new THREE.Vector2(...WIPE_FRAME) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uPower;
      uniform vec2 uSize;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * uSize;
        vec2 fromEdge = min(p, uSize - p);
        float near = min(fromEdge.x, fromEdge.y);
        float outline = 1.0 - smoothstep(0.05, 0.14, near);
        // A faint ruling, as on drafting paper.
        vec2 ruled = abs(fract(p / 2.0) - 0.5) * 2.0;
        float lines = 1.0 - smoothstep(0.0, 0.05, 1.0 - max(ruled.x, ruled.y));
        gl_FragColor = vec4(uColor * (outline * 0.8 + lines * 0.07 + 0.012) * uPower, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/**
 * @param {Object} props.kit - the scene's materials
 * @param {Object} props.yard - the scene's state
 */
export default function Blueprint({ kit, yard }) {
  const frame = useRef();
  const labels = useMemo(() => buildLabels(), []);
  const grid = useMemo(() => buildGrid(), []);
  const ruling = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: COLORS.steel,
        transparent: true,
        opacity: GRID_OPACITY,
        depthWrite: false,
        clippingPlanes: kit.drawSide,
      }),
    [kit],
  );
  const edge = useMemo(() => buildFrame(), []);

  useEffect(
    () => () => {
      grid.dispose();
      ruling.dispose();
      edge.dispose();
    },
    [grid, ruling, edge],
  );

  useFrame(() => {
    const { wipe } = yard;
    // The frame is there only while the change is on its way across.
    const share = Math.abs(wipe.place) / WIPE_REACH;
    const moving = wipe.place !== wipe.to && WIPE_FRAME[0] > 0;
    frame.current.visible = moving;
    if (!moving) return;

    frame.current.position.copy(wipe.normal).multiplyScalar(wipe.place);
    frame.current.quaternion.setFromUnitVectors(FORWARD, wipe.normal);
    edge.uniforms.uPower.value = Math.min(1, (1 - share) * 6);
  });

  return (
    <>
      <lineSegments geometry={grid} material={ruling} raycast={NO_POINTER} />

      <mesh ref={frame} visible={false} material={edge} raycast={NO_POINTER}>
        <planeGeometry args={WIPE_FRAME} />
      </mesh>

      {/* The labels wait for their font to load; the scene does not wait
          for them. */}
      <Suspense fallback={null}>
        {labels.map((label) => (
          <Label key={label.key} label={label} yard={yard} />
        ))}
      </Suspense>
    </>
  );
}
