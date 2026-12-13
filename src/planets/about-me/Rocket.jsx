// src/planets/about-me/Rocket.jsx
// The launch pad beside the capsule and the rocket standing on it. A click
// on the rocket or the capsule sends it up: it climbs straight at first,
// then leans over toward one of the planets in the sky, a different one from
// the last time, and flies off toward it trailing fire. A new rocket then
// appears on the pad.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { openModal } from "../../shared/modalStore";
import { createStarTexture } from "../../shared/starTexture";
import Hint from "./Hint";
import Strut from "./Strut";
import { islandHeightAt } from "./islandShape";
import { SKY_PLANETS } from "./skyPlanetList";
import {
  ROCKET_ACCELERATION,
  ROCKET_AIM_SCATTER,
  ROCKET_COLOR,
  ROCKET_FLAME_COLOR,
  ROCKET_FLAME_GLOW,
  ROCKET_FLIGHT_TIME,
  ROCKET_LIGHT,
  ROCKET_REBUILD_GAP,
  ROCKET_REBUILD_TIME,
  ROCKET_SPOT,
  ROCKET_TOP_SPEED,
  ROCKET_TRAIL_GAP,
  ROCKET_TRAIL_LIFE,
  ROCKET_TRAIL_PUFFS,
  ROCKET_TRAIL_SIZE,
  ROCKET_TRIM_COLOR,
  ROCKET_TURN_BY,
  ROCKET_TURN_FROM,
} from "./tuning";
import { useThing } from "./useThing";

const { smoothstep } = THREE.MathUtils;

const [X, Z] = ROCKET_SPOT;
const UP = new THREE.Vector3(0, 1, 0);
const PAD_TOP = 0.7; // the pad's height; the rocket stands on it
const ROCKET_SCALE = 1.3;
const ROCKET_TOP = 9.4; // the rocket's height, before ROCKET_SCALE
const FIN_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

/* ---------------- the rocket ---------------- */

/** The rocket, standing on its tail at the origin. */
function RocketBody({ looks }) {
  return (
    <group scale={ROCKET_SCALE}>
      <mesh material={looks.dark} position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.4, 0.65, 0.6, 10]} />
      </mesh>
      <mesh material={looks.body} position={[0, 3.8, 0]}>
        <cylinderGeometry args={[0.95, 0.95, 6.4, 12]} />
      </mesh>
      <mesh material={looks.trim} position={[0, 5.7, 0]}>
        <cylinderGeometry args={[0.98, 0.98, 0.8, 12]} />
      </mesh>
      <mesh material={looks.trim} position={[0, 8.2, 0]}>
        <coneGeometry args={[0.95, 2.4, 12]} />
      </mesh>
      <mesh material={looks.window} position={[0, 4.6, 0.9]}>
        <sphereGeometry args={[0.32, 10, 8]} />
      </mesh>
      {FIN_ANGLES.map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <mesh material={looks.trim} position={[0, 1.2, 1.35]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[0.14, 2, 1.3]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------------- its trail ---------------- */

/** The puffs of fire left behind a rocket in flight, each fading as it ages. */
function buildTrail(texture) {
  const positions = new Float32Array(ROCKET_TRAIL_PUFFS * 3);
  const borns = new Float32Array(ROCKET_TRAIL_PUFFS).fill(-1000);
  const seeds = new Float32Array(ROCKET_TRAIL_PUFFS);
  for (let i = 0; i < ROCKET_TRAIL_PUFFS; i++) seeds[i] = Math.random();

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aBorn", new THREE.BufferAttribute(borns, 1));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uLife: { value: ROCKET_TRAIL_LIFE },
      uSize: { value: ROCKET_TRAIL_SIZE },
      uTexture: { value: texture },
      uHot: { value: new THREE.Color(ROCKET_FLAME_COLOR).multiplyScalar(1.6) },
      uCool: { value: new THREE.Color("#5A4A52") },
    },
    vertexShader: /* glsl */ `
      attribute float aBorn, aSeed;
      uniform float uTime, uLife, uSize;
      varying float vLeft;

      void main() {
        float age = uTime - aBorn;
        vLeft = 1.0 - clamp(age / uLife, 0.0, 1.0);

        // Each puff drifts a little its own way, and swells as it cools.
        vec3 spot = position;
        spot.x += sin(aSeed * 40.0) * age * 0.9;
        spot.z += cos(aSeed * 31.0) * age * 0.9;

        vec4 mv = modelViewMatrix * vec4(spot, 1.0);
        gl_PointSize = uSize * (0.5 + 1.6 * (1.0 - vLeft)) * (300.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexture;
      uniform vec3 uHot, uCool;
      varying float vLeft;

      void main() {
        vec4 puff = texture2D(uTexture, gl_PointCoord);
        vec3 color = mix(uCool, uHot, vLeft * vLeft);
        gl_FragColor = vec4(color * puff.rgb * vLeft, puff.a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/* ---------------- a rocket in flight ---------------- */

function Flight({ flight, looks, texture, onGone }) {
  const ref = useRef();
  const flameRef = useRef();
  const lightRef = useRef();
  const state = useRef({
    position: new THREE.Vector3(0, PAD_TOP, 0),
    heading: new THREE.Vector3(0, 1, 0),
    puff: 0, // the next puff of the trail to leave
    puffedAt: 0,
    gone: false,
  });

  const trail = useMemo(() => buildTrail(texture), [texture]);
  useEffect(
    () => () => {
      trail.geometry.dispose();
      trail.material.dispose();
    },
    [trail],
  );

  useFrame(({ clock }, delta) => {
    const group = ref.current;
    if (!group) return;
    const dt = Math.min(delta, 0.1);
    const now = clock.elapsedTime;
    const age = now - flight.born;
    const s = state.current;

    // Straight up off the pad, then over toward its planet, faster and
    // faster.
    const turned = smoothstep(age, ROCKET_TURN_FROM, ROCKET_TURN_BY);
    s.heading.copy(UP).lerp(flight.toward, turned).normalize();
    const speed = Math.min(ROCKET_ACCELERATION * age, ROCKET_TOP_SPEED);
    s.position.addScaledVector(s.heading, speed * dt);

    group.position.copy(s.position);
    group.quaternion.setFromUnitVectors(UP, s.heading);

    // It is far off and small by the end, and then it is gone.
    const left = 1 - smoothstep(age, ROCKET_FLIGHT_TIME - 1.5, ROCKET_FLIGHT_TIME);
    group.visible = left > 0;
    group.scale.setScalar(Math.max(left, 0.001));

    if (flameRef.current) {
      flameRef.current.scale.set(
        0.85 + Math.random() * 0.3,
        0.75 + Math.random() * 0.5,
        0.85 + Math.random() * 0.3,
      );
    }
    if (lightRef.current) {
      lightRef.current.intensity = ROCKET_LIGHT * left * (0.8 + Math.random() * 0.4);
    }

    // A puff of the trail every so often, left where the tail is now.
    const { position, aBorn } = trail.geometry.attributes;
    if (left > 0 && now - s.puffedAt > ROCKET_TRAIL_GAP) {
      s.puffedAt = now;
      position.setXYZ(s.puff, s.position.x, s.position.y, s.position.z);
      aBorn.setX(s.puff, now);
      position.needsUpdate = true;
      aBorn.needsUpdate = true;
      s.puff = (s.puff + 1) % ROCKET_TRAIL_PUFFS;
    }
    trail.material.uniforms.uTime.value = now;

    // Once the last of the trail has faded there is nothing left to draw.
    if (!s.gone && age > ROCKET_FLIGHT_TIME + ROCKET_TRAIL_LIFE) {
      s.gone = true;
      onGone(flight.id);
    }
  });

  return (
    <>
      <group ref={ref} position={[0, PAD_TOP, 0]}>
        <RocketBody looks={looks} />
        {/* The flame, out of its tail. */}
        <group ref={flameRef}>
          <mesh material={looks.flame} position={[0, -2.6, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.95, 5.2, 10]} />
          </mesh>
          <mesh material={looks.flameCore} position={[0, -1.5, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.55, 3, 10]} />
          </mesh>
        </group>
        <pointLight
          ref={lightRef}
          position={[0, -2, 0]}
          color={ROCKET_FLAME_COLOR}
          intensity={0}
          distance={320}
          decay={2}
        />
      </group>
      <points geometry={trail.geometry} material={trail.material} frustumCulled={false} />
    </>
  );
}

/* ---------------- the pad, and all of it ---------------- */

/**
 * @param {boolean} props.still - nothing is launched (reduced motion)
 * @param {Object} props.launchRef - a ref this fills with the function that
 *   launches the rocket, so the capsule can launch it too
 * @param {Function} props.onLiftOff - called with the pad's x and z as a
 *   rocket leaves it
 */
export default function Rocket({ still = false, launchRef, onLiftOff }) {
  const clock = useThree((state) => state.clock);
  const standingRef = useRef();
  const [flights, setFlights] = useState([]);
  // When the rocket on the pad began to appear. Long ago, for the first one.
  const [standingFrom, setStandingFrom] = useState(-100);
  const nextId = useRef(1);
  const lastPlanet = useRef(-1);

  const texture = useMemo(() => createStarTexture(), []);
  const looks = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({
        color: ROCKET_COLOR,
        roughness: 0.45,
        metalness: 0.2,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: ROCKET_TRIM_COLOR,
        roughness: 0.5,
        flatShading: true,
      }),
      dark: new THREE.MeshStandardMaterial({ color: "#2A2F3A", roughness: 0.7 }),
      pad: new THREE.MeshStandardMaterial({
        color: "#59616F",
        roughness: 0.9,
        flatShading: true,
      }),
      window: new THREE.MeshBasicMaterial({ color: "#9FD8FF" }),
      flame: new THREE.MeshBasicMaterial({
        color: new THREE.Color(ROCKET_FLAME_COLOR).multiplyScalar(ROCKET_FLAME_GLOW),
      }),
      flameCore: new THREE.MeshBasicMaterial({
        color: new THREE.Color("#FFF3D0").multiplyScalar(ROCKET_FLAME_GLOW * 1.4),
      }),
    }),
    [],
  );

  useEffect(
    () => () => {
      texture.dispose();
      for (const look of Object.values(looks)) look.dispose();
    },
    [texture, looks],
  );

  function launch() {
    if (still) return;
    const now = clock.elapsedTime;
    // Not until the rocket on the pad is all there.
    if (now < standingFrom + ROCKET_REBUILD_TIME) return;

    // A different planet from the last one, and not dead at it either, so
    // no two flights are the same.
    let planet = Math.floor(Math.random() * SKY_PLANETS.length);
    if (planet === lastPlanet.current) planet = (planet + 1) % SKY_PLANETS.length;
    lastPlanet.current = planet;

    const toward = SKY_PLANETS[planet].direction.clone();
    toward.x += (Math.random() - 0.5) * 2 * ROCKET_AIM_SCATTER;
    toward.y += (Math.random() - 0.5) * 2 * ROCKET_AIM_SCATTER;
    toward.normalize();

    const id = nextId.current++;
    setFlights((list) => [...list, { id, born: now, toward }]);
    setStandingFrom(now + ROCKET_REBUILD_GAP);
    onLiftOff?.(X, Z);
  }

  // The capsule launches it too.
  useEffect(() => {
    launchRef.current = launch;
  });

  function remove(id) {
    setFlights((list) => list.filter((one) => one.id !== id));
  }

  const [hovered, handlers] = useThing({
    onClick: launch,
    onOpen: () => openModal("experience"),
  });

  useFrame(({ clock: { elapsedTime } }) => {
    const standing = standingRef.current;
    if (!standing) return;
    const grown = smoothstep(
      elapsedTime,
      standingFrom,
      standingFrom + ROCKET_REBUILD_TIME,
    );
    standing.visible = grown > 0;
    standing.scale.setScalar(Math.max(grown, 0.001));
  });

  return (
    <group position={[X, islandHeightAt(X, Z) - 0.25, Z]}>
      <group {...handlers}>
        {/* The pad, and the tower that holds the rocket up. */}
        <mesh material={looks.pad} position={[0, PAD_TOP / 2, 0]}>
          <cylinderGeometry args={[4.2, 4.6, PAD_TOP, 10]} />
        </mesh>
        <Strut from={[-3, PAD_TOP, -0.7]} to={[-2.6, 11, -0.5]} radius={0.16} material={looks.pad} />
        <Strut from={[-3, PAD_TOP, 0.7]} to={[-2.6, 11, 0.5]} radius={0.16} material={looks.pad} />
        <Strut from={[-3, 3.4, -0.7]} to={[-2.8, 6.4, 0.6]} radius={0.1} material={looks.pad} />
        <Strut from={[-2.8, 6.4, 0.6]} to={[-2.7, 9.4, -0.6]} radius={0.1} material={looks.pad} />
        <Strut from={[-2.7, 9, 0]} to={[-1.2, 9, 0]} radius={0.12} material={looks.pad} />

        <group ref={standingRef} position={[0, PAD_TOP, 0]}>
          <RocketBody looks={looks} />
        </group>
      </group>

      {flights.map((flight) => (
        <Flight
          key={flight.id}
          flight={flight}
          looks={looks}
          texture={texture}
          onGone={remove}
        />
      ))}

      {hovered && !still && (
        <Hint position={[0, PAD_TOP + ROCKET_TOP * ROCKET_SCALE + 3, 0]}>
          click to launch
        </Hint>
      )}
    </group>
  );
}
