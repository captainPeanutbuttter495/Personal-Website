// src/planets/coaching-dashboard/ClaudeCore.jsx
// Claude, at the end of the data path: a warm ball of points with three
// rings turning round it, a bead running on each. A click asks it for a
// note. Readings run in, the rings quicken while it thinks, and the note
// goes back to the dashboard. Each time it is asked the rings swing round
// to new angles. With too few days of data it is not asked at all: it only
// dims and shakes its head.
//
// It is an abstract shape, not Anthropic's mark.
import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { shared } from "./shared";
import {
  CLICK_SLOP,
  COLORS,
  CORE_GATHER_SPEED,
  CORE_POINTS,
  CORE_RADIUS,
  CORE_RING_SPEED,
  CORE_RINGS,
  CORE_THINK_SPEED,
  STATION_FLARE_TIME,
  STATION_HIT_RADIUS,
  STATION_LABEL_SIZE,
  STATION_SPOTS,
} from "./tuning";

const SPOT = STATION_SPOTS.claude;
const REFUSE_TIME = 0.7; // seconds it shakes when it has too little to go on
const FORWARD = new THREE.Vector3(0, 0, 1);

function randomAxis() {
  return new THREE.Vector3(
    Math.random() * 2 - 1,
    Math.random() * 2 - 1,
    Math.random() * 2 - 1,
  ).normalize();
}

function buildCore() {
  const positions = new Float32Array(CORE_POINTS * 3);
  const seeds = new Float32Array(CORE_POINTS);
  for (let i = 0; i < CORE_POINTS; i++) {
    // Evenly over the ball, then some pulled inward so it has depth.
    const y = 1 - (i / (CORE_POINTS - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    const round = i * 2.39996323;
    const deep = CORE_RADIUS * (Math.random() < 0.3 ? 0.45 + Math.random() * 0.5 : 1);
    positions[i * 3] = Math.cos(round) * ring * deep;
    positions[i * 3 + 1] = y * deep;
    positions[i * 3 + 2] = Math.sin(round) * ring * deep;
    seeds[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uColor: { value: new THREE.Color(COLORS.claude) },
      uPower: { value: 1 },
      uQuick: { value: 1 }, // how fast the points shimmer
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uPixels, uTime, uPower, uQuick;
      varying float vBright;

      void main() {
        vBright = (0.6 + 0.4 * sin(uTime * (1.2 + 2.0 * aSeed) * uQuick + aSeed * 30.0)) * uPower;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = max((0.05 + 0.04 * aSeed) * uPixels / -mv.z, 1.5);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vBright;

      void main() {
        float edge = length(gl_PointCoord - 0.5);
        float disc = 1.0 - smoothstep(0.15, 0.5, edge);
        gl_FragColor = vec4(uColor * vBright * disc, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/**
 * @param {Object} props.lab - the scene's state
 * @param {Function} props.onHover - called with "claude", or null
 * @param {Function} props.onPick - called with "claude" on a click
 */
export default function ClaudeCore({ lab, onHover, onPick }) {
  const group = useRef();
  const hovered = useRef(false);
  const ringGroups = useRef([]);
  const beads = useRef([]);

  const core = useMemo(() => buildCore(), []);
  const ringMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
    [],
  );
  const beadMaterial = useMemo(() => new THREE.MeshBasicMaterial(), []);
  const glowMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: COLORS.claude,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const warm = useMemo(() => new THREE.Color(COLORS.claude), []);
  const cold = useMemo(() => new THREE.Color(COLORS.slate), []);

  // Each ring: the way it faces now and the way it is swinging round to,
  // how far its bead has run, the axis it slowly tumbles about, and how
  // far it has tumbled.
  const rings = useMemo(
    () =>
      CORE_RINGS.map((radius, i) => ({
        radius,
        facing: new THREE.Quaternion().setFromUnitVectors(FORWARD, randomAxis()),
        target: new THREE.Quaternion().setFromUnitVectors(FORWARD, randomAxis()),
        bead: Math.random() * Math.PI * 2,
        way: i % 2 === 0 ? 1 : -1,
        tumbleAxis: randomAxis(),
        tumble: 0,
      })),
    [],
  );
  const state = useRef({ asked: 0, speed: CORE_RING_SPEED });
  const turn = useMemo(() => new THREE.Quaternion(), []);

  useEffect(
    () => () => {
      core.geometry.dispose();
      core.material.dispose();
      ringMaterial.dispose();
      beadMaterial.dispose();
      glowMaterial.dispose();
    },
    [core, ringMaterial, beadMaterial, glowMaterial],
  );
  useEffect(
    () => () => {
      if (hovered.current) document.body.style.cursor = "default";
    },
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const { time, claude } = lab;

    // Asked again: every ring swings round to a new angle.
    if (state.current.asked !== claude.asked) {
      state.current.asked = claude.asked;
      rings.forEach((ring) => ring.target.setFromUnitVectors(FORWARD, randomAxis()));
    }

    // How fast everything turns: slow at rest, quicker as readings run in,
    // quickest while it thinks. It eases from one to the next.
    const wanted =
      claude.phase === "think"
        ? CORE_THINK_SPEED
        : claude.phase === "gather"
          ? CORE_GATHER_SPEED
          : CORE_RING_SPEED;
    state.current.speed += (wanted - state.current.speed) * Math.min(1, dt * 3);
    const speed = lab.still ? 0 : state.current.speed;

    const age = time - (lab.stationAt.claude ?? -Infinity);
    const left = age >= 0 && age < STATION_FLARE_TIME ? 1 - age / STATION_FLARE_TIME : 0;
    const flare = (lab.stationPower.claude ?? 0) * left * left;
    const refused = Math.max(0, 1 - (time - claude.refusedAt) / REFUSE_TIME);
    const thinking = claude.phase === "think" && !lab.still ? 0.5 + 0.5 * Math.sin(time * 9) : 0;

    rings.forEach((ring, i) => {
      ring.facing.slerp(ring.target, Math.min(1, dt * 2.5));
      ring.tumble += speed * 0.4 * dt * ring.way;
      ring.bead += speed * (1.6 + i * 0.5) * dt * ring.way;

      const ringGroup = ringGroups.current[i];
      if (!ringGroup) return;
      turn.setFromAxisAngle(ring.tumbleAxis, ring.tumble);
      ringGroup.quaternion.copy(turn).multiply(ring.facing);
      beads.current[i]?.position.set(
        Math.cos(ring.bead) * ring.radius,
        Math.sin(ring.bead) * ring.radius,
        0,
      );
    });

    // Warm, brighter as it works; grey for a moment when it has too little.
    const power = 0.85 + 0.5 * thinking + 1.6 * flare + (hovered.current ? 0.35 : 0);
    core.material.uniforms.uColor.value.lerpColors(warm, cold, refused * 0.8);
    core.material.uniforms.uPower.value = power * (1 - 0.4 * refused);
    core.material.uniforms.uQuick.value = 1 + speed;
    ringMaterial.color.lerpColors(warm, cold, refused * 0.8).multiplyScalar(0.5 + 0.5 * power);
    ringMaterial.opacity = 0.75;
    beadMaterial.color.copy(warm).multiplyScalar(1.3 + power);

    const breath = lab.still ? 0 : 0.04 * Math.sin(time * 1.3);
    group.current.scale.setScalar(1 + breath + 0.18 * Math.min(flare, 1.3));
    // The shake of the head.
    group.current.position.x = SPOT[0] + Math.sin(time * 38) * 0.07 * refused;
  });

  return (
    <group ref={group} position={SPOT}>
      <points
        geometry={core.geometry}
        material={core.material}
        frustumCulled={false}
        raycast={() => null}
      />
      <mesh material={glowMaterial} raycast={() => null}>
        <sphereGeometry args={[CORE_RADIUS * 0.8, 24, 16]} />
      </mesh>

      {rings.map((ring, i) => (
        <group key={ring.radius} ref={(made) => (ringGroups.current[i] = made)}>
          <mesh material={ringMaterial} raycast={() => null}>
            <torusGeometry args={[ring.radius, 0.011, 6, 96]} />
          </mesh>
          <mesh
            ref={(made) => (beads.current[i] = made)}
            material={beadMaterial}
            raycast={() => null}
          >
            <sphereGeometry args={[0.05, 12, 8]} />
          </mesh>
        </group>
      ))}

      {/* The name waits for its font to load; the scene does not wait for it. */}
      <Suspense fallback={null}>
        <Billboard position={[0, -1.75, 0]}>
          <Text
            fontSize={STATION_LABEL_SIZE * 1.15}
            color={COLORS.text}
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.06}
            outlineWidth={STATION_LABEL_SIZE * 0.08}
            outlineColor={COLORS.ground}
            raycast={() => null}
          >
            Claude
          </Text>
        </Billboard>
      </Suspense>

      {/* This unseen ball takes the pointer for the whole of it. */}
      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          lab.askClaude();
          onPick?.("claude");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hovered.current = true;
          document.body.style.cursor = "pointer";
          onHover?.("claude");
        }}
        onPointerOut={() => {
          hovered.current = false;
          document.body.style.cursor = "default";
          onHover?.(null);
        }}
      >
        <sphereGeometry args={[STATION_HIT_RADIUS * 1.35, 12, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
}
