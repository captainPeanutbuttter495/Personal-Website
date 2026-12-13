// src/planets/about-me/Campfire.jsx
// The campfire: the Interests panel. Round it are the three things the panel
// is about: a telescope, a handheld console and a fan of cards. The fire
// lights the sand, embers rise from it all the time, and a click sends up a
// burst of sparks that drifts off a different way each time.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { openModal } from "../../shared/modalStore";
import { createStarTexture } from "../../shared/starTexture";
import Hint from "./Hint";
import Strut from "./Strut";
import { INTERESTS } from "./content";
import { islandHeightAt } from "./islandShape";
import {
  CAMPFIRE_SPOT,
  EMBER_COUNT,
  EMBER_HEIGHT,
  EMBER_SIZE,
  FIRE_COLOR,
  FIRE_CORE_COLOR,
  FIRE_FLARE,
  FIRE_FLARE_TIME,
  FIRE_GLOW,
  FIRE_LIGHT,
  FIRE_LIGHT_REACH,
  ROCK_COLOR,
  SPARK_COOLDOWN,
  SPARK_COUNT,
  SPARK_DRIFT,
  SPARK_LIFE,
  SPARK_MIN_TURN,
  SPARK_SIZE,
} from "./tuning";
import { useThing } from "./useThing";

const [X, Z] = CAMPFIRE_SPOT;
const STONES = 8;
const STILL_TIME = 3; // the moment the embers are shown at when nothing may move

// The name each thing shows under the pointer, from the panel's own list.
const NAMES = Object.fromEntries(
  INTERESTS.map((interest) => [interest.icon, interest.name]),
);

/* ---------------- embers and sparks ---------------- */

const SPECK_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec3 uColor;
  varying float vLeft;

  void main() {
    vec4 speck = texture2D(uTexture, gl_PointCoord);
    gl_FragColor = vec4(uColor * speck.rgb * vLeft, speck.a);
  }
`;

function buildSpecks(count, texture, uniforms, vertexShader) {
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();

  const geometry = new THREE.BufferGeometry();
  // Unused: the shader works out where each speck is. Three needs it.
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(count * 3), 3),
  );
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: STILL_TIME },
      uTexture: { value: texture },
      uColor: { value: new THREE.Color(FIRE_CORE_COLOR).multiplyScalar(FIRE_GLOW) },
      ...uniforms,
    },
    vertexShader,
    fragmentShader: SPECK_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/** The embers that rise from the fire all the time. */
function buildEmbers(texture) {
  return buildSpecks(
    EMBER_COUNT,
    texture,
    { uHeight: { value: EMBER_HEIGHT }, uSize: { value: EMBER_SIZE } },
    /* glsl */ `
      attribute vec4 aSeed; // when in its rise, angle, how far out, speed
      uniform float uTime, uHeight, uSize;
      varying float vLeft;

      void main() {
        // Each one rises, winding outward, fades, and starts again.
        float life = fract(uTime * 0.16 * (0.6 + aSeed.w) + aSeed.x);
        float angle = aSeed.y * 6.283 + life * 2.4;
        float wide = aSeed.z * (0.4 + 1.8 * life);
        vec3 spot = vec3(cos(angle) * wide, 1.2 + life * uHeight, sin(angle) * wide);

        vLeft = (1.0 - life) * smoothstep(0.0, 0.1, life);
        vec4 mv = modelViewMatrix * vec4(spot, 1.0);
        gl_PointSize = uSize * vLeft * (300.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
  );
}

/** The burst of sparks a click sends up. */
function buildSparks(texture) {
  return buildSpecks(
    SPARK_COUNT,
    texture,
    {
      uBurstAt: { value: -1000 },
      uLife: { value: SPARK_LIFE },
      uSize: { value: SPARK_SIZE },
      uDrift: { value: new THREE.Vector2() },
    },
    /* glsl */ `
      attribute vec4 aSeed; // how late it leaves, angle, how high, how far out
      uniform float uTime, uBurstAt, uLife, uSize;
      uniform vec2 uDrift;
      varying float vLeft;

      void main() {
        float age = uTime - uBurstAt - aSeed.x * 0.35;
        float along = clamp(age / (uLife * (0.6 + 0.4 * aSeed.z)), 0.0, 1.0);
        float alive = step(0.0, age) * (1.0 - step(1.0, along));

        // Thrown up and outward, slowing as it climbs, and carried off
        // sideways the way this burst drifts.
        float angle = aSeed.y * 6.283;
        float outward = aSeed.w * 3.5 * (1.0 - exp(-age * 2.5));
        vec3 spot = vec3(cos(angle) * outward, 1.5, sin(angle) * outward);
        spot.y += (6.0 + 13.0 * aSeed.z) * (1.0 - exp(-age * 0.9));
        spot.xz += uDrift * age * (0.5 + aSeed.z);
        spot.x += sin(age * 5.0 + aSeed.y * 30.0) * 0.4;

        vLeft = alive * (1.0 - along);
        vec4 mv = modelViewMatrix * vec4(spot, 1.0);
        gl_PointSize = uSize * (0.4 + vLeft) * alive * (300.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
  );
}

/* ---------------- the things round the fire ---------------- */

/** One of the things round the fire: it tells the camp when the pointer is on it. */
function Prop({ name, onName, children, ...props }) {
  return (
    <group
      {...props}
      onPointerOver={() => onName(name)}
      onPointerOut={() => onName(null)}
    >
      {children}
    </group>
  );
}

function Telescope({ looks }) {
  const head = [0, 5, 0]; // where the legs meet and the tube turns
  // The way the tube points: up at the sky, over the sea.
  const aim = new THREE.Vector3(-0.3, 0.72, -0.55).normalize();
  const at = (along) => [aim.x * along, head[1] + aim.y * along, aim.z * along];

  return (
    <>
      <Strut from={[-1.7, 0, 1.2]} to={head} radius={0.12} material={looks.metal} />
      <Strut from={[1.8, 0, 0.9]} to={head} radius={0.12} material={looks.metal} />
      <Strut from={[0, 0, -2]} to={head} radius={0.12} material={looks.metal} />
      <Strut from={at(-2.6)} to={at(3.8)} radius={0.55} material={looks.tube} />
      <Strut from={at(3.6)} to={at(4.4)} radius={0.72} material={looks.metal} />
      <Strut from={at(-3.3)} to={at(-2.6)} radius={0.3} material={looks.metal} />
    </>
  );
}

function Console({ looks }) {
  return (
    <>
      <mesh material={looks.console}>
        <boxGeometry args={[3.6, 1.7, 0.34]} />
      </mesh>
      <mesh material={looks.screen} position={[0, 0, 0.18]}>
        <planeGeometry args={[2, 1.2]} />
      </mesh>
      {/* A stick on one side and two buttons on the other. */}
      <mesh material={looks.metal} position={[-1.4, 0.1, 0.22]}>
        <sphereGeometry args={[0.2, 10, 8]} />
      </mesh>
      <mesh material={looks.buttonA} position={[1.5, 0.25, 0.2]}>
        <sphereGeometry args={[0.13, 8, 6]} />
      </mesh>
      <mesh material={looks.buttonB} position={[1.25, -0.1, 0.2]}>
        <sphereGeometry args={[0.13, 8, 6]} />
      </mesh>
    </>
  );
}

const CARD_FAN = [-0.32, 0, 0.32]; // radians each card leans from upright

function Cards({ looks }) {
  return CARD_FAN.map((lean, i) => (
    // Each turns about its foot, and stands a hair in front of the last.
    <group key={lean} position={[0, 0, i * 0.08]} rotation={[0, 0, -lean]}>
      <mesh material={looks.card} position={[0, 1.7, 0]}>
        <boxGeometry args={[2.3, 3.2, 0.06]} />
      </mesh>
      <mesh material={looks.cardArt[i]} position={[0, 2.2, 0.04]}>
        <planeGeometry args={[1.8, 1.5]} />
      </mesh>
      <mesh material={looks.cardLine} position={[0, 1.05, 0.04]}>
        <planeGeometry args={[1.8, 0.5]} />
      </mesh>
    </group>
  ));
}

/* ---------------- all of it ---------------- */

/**
 * @param {boolean} props.still - no flicker and no sparks (reduced motion)
 */
export default function Campfire({ still = false }) {
  const clock = useThree((state) => state.clock);
  const flameRef = useRef();
  const lightRef = useRef();
  const burstAt = useRef(-1000);
  const drift = useRef(Math.random() * Math.PI * 2); // the way the last burst went
  const [named, setNamed] = useState(null); // the thing under the pointer, if any

  const texture = useMemo(() => createStarTexture(), []);
  const embers = useMemo(() => buildEmbers(texture), [texture]);
  const sparks = useMemo(() => buildSparks(texture), [texture]);

  const looks = useMemo(() => {
    const glowing = (color, glow) =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(glow),
      });
    const matte = (color) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true });

    return {
      stone: matte(ROCK_COLOR),
      wood: matte("#3B2718"),
      flame: glowing(FIRE_COLOR, FIRE_GLOW),
      flameCore: glowing(FIRE_CORE_COLOR, FIRE_GLOW * 1.3),
      metal: new THREE.MeshStandardMaterial({
        color: "#8A93A3",
        roughness: 0.45,
        metalness: 0.6,
      }),
      tube: new THREE.MeshStandardMaterial({
        color: "#E8ECF2",
        roughness: 0.5,
        metalness: 0.2,
      }),
      console: matte("#2B3140"),
      screen: glowing("#5FE3D0", 1.5),
      buttonA: glowing("#FF6B6B", 1.3),
      buttonB: glowing("#FFD93D", 1.3),
      card: matte("#F1E8D0"),
      cardLine: matte("#B9AD8E"),
      cardArt: ["#F2B632", "#4F8FE8", "#E0564F"].map((color) => glowing(color, 0.9)),
    };
  }, []);

  useEffect(
    () => () => {
      texture.dispose();
      for (const specks of [embers, sparks]) {
        specks.geometry.dispose();
        specks.material.dispose();
      }
      for (const look of Object.values(looks).flat()) look.dispose();
    },
    [texture, embers, sparks, looks],
  );

  function burst() {
    if (still) return;
    const now = clock.elapsedTime;
    if (now - burstAt.current < SPARK_COOLDOWN) return;
    burstAt.current = now;

    // A new way every time: anywhere round the compass, except close to
    // the way the last burst went.
    const least = THREE.MathUtils.degToRad(SPARK_MIN_TURN);
    drift.current += least + Math.random() * (Math.PI * 2 - 2 * least);
    const speed = SPARK_DRIFT * (0.6 + Math.random() * 0.8);

    const { uniforms } = sparks.material;
    uniforms.uBurstAt.value = now;
    uniforms.uDrift.value.set(
      Math.cos(drift.current) * speed,
      Math.sin(drift.current) * speed,
    );
  }

  const [hovered, handlers] = useThing({
    onClick: burst,
    onOpen: () => openModal("interests"),
  });

  useFrame(({ clock: { elapsedTime: now } }) => {
    if (still) return;
    embers.material.uniforms.uTime.value = now;
    sparks.material.uniforms.uTime.value = now;

    // The fire flickers, and flares up for a moment after a click.
    const flicker =
      0.85 + 0.1 * Math.sin(now * 11) + 0.08 * Math.sin(now * 23.7 + 1.3);
    const flare =
      1 + (FIRE_FLARE - 1) * Math.exp((-3 * (now - burstAt.current)) / FIRE_FLARE_TIME);

    if (flameRef.current) {
      flameRef.current.scale.set(
        (0.9 + 0.1 * Math.sin(now * 7.3)) * Math.sqrt(flare),
        flicker * flare,
        (0.9 + 0.1 * Math.cos(now * 6.1)) * Math.sqrt(flare),
      );
    }
    if (lightRef.current) lightRef.current.intensity = FIRE_LIGHT * flicker * flare;
  });

  return (
    <group position={[X, islandHeightAt(X, Z) - 0.1, Z]}>
      <group {...handlers}>
        {/* The ring of stones and the logs leaning together inside it. */}
        {Array.from({ length: STONES }, (_, i) => {
          const angle = (i / STONES) * Math.PI * 2;
          return (
            <mesh
              key={i}
              material={looks.stone}
              position={[Math.cos(angle) * 2.5, 0.35, Math.sin(angle) * 2.5]}
              rotation={[i, i * 2.1, 0]}
              scale={[0.9, 0.65, 0.8]}
            >
              <dodecahedronGeometry args={[1, 0]} />
            </mesh>
          );
        })}
        <Strut from={[-1.6, 0.2, 0.9]} to={[0.4, 2.3, -0.2]} radius={0.36} material={looks.wood} />
        <Strut from={[1.6, 0.2, 0.8]} to={[-0.4, 2.3, -0.1]} radius={0.36} material={looks.wood} />
        <Strut from={[0.1, 0.2, -1.8]} to={[0, 2.3, 0.4]} radius={0.36} material={looks.wood} />

        <group ref={flameRef}>
          <mesh material={looks.flame} position={[0, 2.5, 0]}>
            <coneGeometry args={[1.35, 4.4, 9]} />
          </mesh>
          <mesh material={looks.flameCore} position={[0, 1.9, 0.15]}>
            <coneGeometry args={[0.78, 2.9, 9]} />
          </mesh>
          <mesh material={looks.flame} position={[0.7, 1.5, -0.3]}>
            <coneGeometry args={[0.6, 2.1, 7]} />
          </mesh>
        </group>

        {/* A log to sit on, and the things kept by the fire. */}
        <mesh material={looks.wood} position={[7.2, 0.9, -2.2]} rotation={[0, 0.5, Math.PI / 2]}>
          <cylinderGeometry args={[1, 1, 7, 9]} />
        </mesh>

        <Prop name="telescope" onName={setNamed} position={[-7.5, 0, -1.5]}>
          <Telescope looks={looks} />
        </Prop>
        <Prop
          name="console"
          onName={setNamed}
          position={[6.4, 1.7, -0.9]}
          rotation={[-0.4, 0.5, 0]}
        >
          <Console looks={looks} />
        </Prop>
        <Prop
          name="cards"
          onName={setNamed}
          position={[2.2, 0.1, 5]}
          rotation={[-0.3, -0.15, 0]}
        >
          <Cards looks={looks} />
        </Prop>
      </group>

      <pointLight
        ref={lightRef}
        position={[0, 3.2, 0]}
        color={FIRE_COLOR}
        intensity={FIRE_LIGHT}
        distance={FIRE_LIGHT_REACH}
        decay={2}
      />

      <points
        geometry={embers.geometry}
        material={embers.material}
        frustumCulled={false}
        raycast={() => null}
      />
      <points
        geometry={sparks.geometry}
        material={sparks.material}
        frustumCulled={false}
        raycast={() => null}
      />

      {hovered && (
        <Hint position={[0, 10.5, 0]}>
          {named ? `${NAMES[named]}\n` : ""}
          {still
            ? "Interests · double-click to open"
            : "Interests · click for sparks, double-click to open"}
        </Hint>
      )}
    </group>
  );
}
