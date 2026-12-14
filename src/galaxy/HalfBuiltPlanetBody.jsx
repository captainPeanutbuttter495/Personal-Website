// src/galaxy/HalfBuiltPlanetBody.jsx
// A planet drawn as a world still under construction instead of a ball of
// particles: part of it plated in the planet's colour, the rest an open
// lattice with its core showing through, and welding sparks along the ragged
// edge between, where plates go on, cool, and come off again. Used for the
// planet whose page is a shipyard: the one project still being built (the
// Challenge Platform).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { seededRandom } from "../shared/seededRandom";
import { createStarTexture } from "../shared/starTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  HALF_BUILT_PLANET_AXIS,
  HALF_BUILT_PLANET_COLUMNS,
  HALF_BUILT_PLANET_CORE_BRIGHTNESS,
  HALF_BUILT_PLANET_CORE_SIZE,
  HALF_BUILT_PLANET_HALO_BRIGHTNESS,
  HALF_BUILT_PLANET_HALO_REACH,
  HALF_BUILT_PLANET_LATTICE_BRIGHTNESS,
  HALF_BUILT_PLANET_LATTICE_COLOR,
  HALF_BUILT_PLANET_LEVEL,
  HALF_BUILT_PLANET_PLATE_BRIGHTNESS,
  HALF_BUILT_PLANET_RAGGED,
  HALF_BUILT_PLANET_RIM,
  HALF_BUILT_PLANET_ROWS,
  HALF_BUILT_PLANET_SEAM_BRIGHTNESS,
  HALF_BUILT_PLANET_SEAM_WIDTH,
  HALF_BUILT_PLANET_SEED,
  HALF_BUILT_PLANET_SPARK_COLOR,
  HALF_BUILT_PLANET_SPARK_SIZE,
  HALF_BUILT_PLANET_TURN_SPEED,
  HALF_BUILT_PLANET_WORK_BAND,
  HALF_BUILT_PLANET_WORK_EVERY,
  PARTICLE_BRIGHTNESS,
} from "./tuning";

const TAU = Math.PI * 2;
const COLUMNS = HALF_BUILT_PLANET_COLUMNS;
const ROWS = HALF_BUILT_PLANET_ROWS;
// The share of its time a plate at the edge is on, and the share of its
// time the weld that puts it there burns. The shaders have the same.
const ON_SHARE = 0.5;
const WELD_SHARE = 0.09;

const SHELL_VERTEX = /* glsl */ `
  varying vec3 vPlace, vNormal, vToCamera;

  void main() {
    vPlace = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vToCamera = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

/**
 * What is known about each plate: how far its edge of the plating is
 * ragged, where in its round of work it starts, and how light its metal is.
 * Kept as a small picture the shader looks plates up in, one dot a plate,
 * and as a list of the plates at the edge, where the sparks are.
 */
function buildPlates() {
  const random = seededRandom(HALF_BUILT_PLANET_SEED);
  const axis = new THREE.Vector3(...HALF_BUILT_PLANET_AXIS).normalize();
  const data = new Uint8Array(COLUMNS * ROWS * 4);
  const working = [];
  const middle = new THREE.Vector3();

  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const ragged = Math.floor(random() * 256);
      const phase = Math.floor(random() * 256);
      const shade = Math.floor(random() * 256);
      data.set([ragged, phase, shade, 255], (row * COLUMNS + column) * 4);

      // The same sums as the shader's, to find the plates being fitted.
      const lon = ((column + 0.5) / COLUMNS - 0.5) * TAU;
      const lat = ((row + 0.5) / ROWS - 0.5) * Math.PI;
      middle.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
      const height = middle.dot(axis) + (ragged / 255 - 0.5) * HALF_BUILT_PLANET_RAGGED;
      const past = height - HALF_BUILT_PLANET_LEVEL;
      if (past >= 0 && past < HALF_BUILT_PLANET_WORK_BAND) {
        working.push({ middle: middle.clone(), phase: phase / 255 });
      }
    }
  }

  const texture = new THREE.DataTexture(data, COLUMNS, ROWS, THREE.RGBAFormat);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return { texture, working, axis };
}

/** The skin: plating where it has gone on, and a frame to see through where it has not. */
function buildShell(color, plates) {
  const tint = new THREE.Color(color).multiplyScalar(PARTICLE_BRIGHTNESS);
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPlates: { value: plates.texture },
      uGrid: { value: new THREE.Vector2(COLUMNS, ROWS) },
      uAxis: { value: plates.axis },
      uLevel: { value: HALF_BUILT_PLANET_LEVEL },
      uRagged: { value: HALF_BUILT_PLANET_RAGGED },
      uBand: { value: HALF_BUILT_PLANET_WORK_BAND },
      uEvery: { value: HALF_BUILT_PLANET_WORK_EVERY },
      uSeamWidth: { value: HALF_BUILT_PLANET_SEAM_WIDTH },
      uPlate: { value: tint.clone().multiplyScalar(HALF_BUILT_PLANET_PLATE_BRIGHTNESS) },
      uSeam: { value: tint.clone().multiplyScalar(HALF_BUILT_PLANET_SEAM_BRIGHTNESS) },
      uRim: { value: tint.clone().multiplyScalar(HALF_BUILT_PLANET_RIM) },
      uHot: {
        value: new THREE.Color(HALF_BUILT_PLANET_SPARK_COLOR).multiplyScalar(PARTICLE_BRIGHTNESS),
      },
      uLattice: {
        value: new THREE.Color(HALF_BUILT_PLANET_LATTICE_COLOR).multiplyScalar(
          PARTICLE_BRIGHTNESS * HALF_BUILT_PLANET_LATTICE_BRIGHTNESS,
        ),
      },
    },
    vertexShader: SHELL_VERTEX,
    fragmentShader: /* glsl */ `
      uniform sampler2D uPlates;
      uniform vec2 uGrid;
      uniform vec3 uAxis, uPlate, uSeam, uRim, uHot, uLattice;
      uniform float uTime, uLevel, uRagged, uBand, uEvery, uSeamWidth;
      varying vec3 vPlace, vNormal, vToCamera;

      void main() {
        vec3 p = normalize(vPlace);
        // Round it and up it, each from 0 to 1. Straight over a pole there
        // is no "round"; any will do.
        float around = abs(p.x) + abs(p.z) > 0.00001 ? atan(p.z, p.x) / 6.2831853 + 0.5 : 0.0;
        float up = asin(clamp(p.y, -1.0, 1.0)) / 3.1415927 + 0.5;
        vec2 at = vec2(around, up) * uGrid;
        vec2 plate = min(floor(at), uGrid - 1.0);
        vec2 within = at - plate;
        vec2 fromEdge = min(within, 1.0 - within);
        float seam = 1.0 - smoothstep(uSeamWidth, uSeamWidth * 1.8, min(fromEdge.x, fromEdge.y));

        vec2 middle = (plate + 0.5) / uGrid;
        vec4 about = texture2D(uPlates, middle); // ragged, phase, shade
        float lon = (middle.x - 0.5) * 6.2831853;
        float lat = (middle.y - 0.5) * 3.1415927;
        vec3 toward = vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
        float past = dot(toward, uAxis) + (about.r - 0.5) * uRagged - uLevel;

        // A plate at the edge goes on, cools, and comes off again.
        float phase = fract(uTime / uEvery + about.g);
        bool working = past >= 0.0 && past < uBand;
        bool plated = past < 0.0 || (working && phase < ${ON_SHARE.toFixed(2)});
        float heat = working && plated ? clamp(1.0 - phase / 0.24, 0.0, 1.0) : 0.0;

        vec3 color;
        if (plated) {
          if (gl_FrontFacing) {
            // Clamped at both ends: a hair over 1 would make the power
            // below not a number.
            float facing = clamp(dot(normalize(vNormal), normalize(vToCamera)), 0.0, 1.0);
            float rim = pow(1.0 - facing, 2.4);
            color = uPlate * (0.65 + 0.7 * about.b) + uSeam * seam * 0.8 + uRim * rim
              + uHot * heat * (0.3 + 0.7 * seam);
          } else {
            color = uPlate * 0.2; // the inside of the plating, seen through the frame
          }
        } else {
          if (seam < 0.5) discard;
          color = uLattice * (gl_FrontFacing ? 1.0 : 0.38);
        }
        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });
}

/** The core, which shows through the frame: a dim ball, lightest at its middle. */
function buildCore(color) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: {
        value: new THREE.Color(color).multiplyScalar(
          PARTICLE_BRIGHTNESS * HALF_BUILT_PLANET_CORE_BRIGHTNESS,
        ),
      },
    },
    vertexShader: SHELL_VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying vec3 vPlace, vNormal, vToCamera;

      void main() {
        float facing = clamp(dot(normalize(vNormal), normalize(vToCamera)), 0.0, 1.0);
        gl_FragColor = vec4(uColor * (0.25 + 0.75 * facing * facing), 1.0);
      }
    `,
  });
}

/** The glow round the ball: brightest against its edge, gone at its own. */
function buildHalo(color) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: {
        value: new THREE.Color(color).multiplyScalar(
          PARTICLE_BRIGHTNESS * HALF_BUILT_PLANET_HALO_BRIGHTNESS,
        ),
      },
      // How steeply the far side of the halo faces away where it meets the
      // ball's edge, which is where the glow is at its full strength.
      uEdge: { value: Math.sqrt(1 - (1 / HALF_BUILT_PLANET_HALO_REACH) ** 2) },
    },
    vertexShader: SHELL_VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uEdge;
      varying vec3 vPlace, vNormal, vToCamera;

      void main() {
        // The inside of the halo's far half is what is seen.
        float away = max(-dot(normalize(vNormal), normalize(vToCamera)), 0.0);
        float glow = pow(clamp(away / uEdge, 0.0, 1.0), 2.2);
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/** The welds: a spark over each plate at the edge, lit while that plate is going on. */
function buildSparks(texture, plates, radius) {
  const count = plates.working.length;
  const position = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  plates.working.forEach((plate, i) => {
    plate.middle.clone().multiplyScalar(radius * 1.012).toArray(position, i * 3);
    phase[i] = plate.phase;
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: texture },
      uColor: {
        value: new THREE.Color(HALF_BUILT_PLANET_SPARK_COLOR).multiplyScalar(
          PARTICLE_BRIGHTNESS * 1.6,
        ),
      },
      uEvery: { value: HALF_BUILT_PLANET_WORK_EVERY },
      uSize: { value: HALF_BUILT_PLANET_SPARK_SIZE },
    },
    vertexShader: /* glsl */ `
      attribute float aPhase;
      uniform float uTime, uEvery, uSize;
      varying float vLit;

      void main() {
        float phase = fract(uTime / uEvery + aPhase);
        // Lit only while the weld burns, and unsteady, as a weld is.
        float burning = 1.0 - step(${WELD_SHARE.toFixed(2)}, phase);
        vLit = burning * (0.55 + 0.45 * sin(uTime * 37.0 + aPhase * 91.0));

        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        // A body drawn large and far off (in the About Me page's sky)
        // keeps its look: its points grow with it.
        float grown = length(modelMatrix[0].xyz);
        gl_PointSize = uSize * vLit * (220.0 * grown / max(-mv.z, 0.1));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexture;
      uniform vec3 uColor;
      varying float vLit;

      void main() {
        if (vLit <= 0.0) discard;
        vec4 speck = texture2D(uTexture, gl_PointCoord);
        gl_FragColor = vec4(uColor * speck.rgb * vLit, speck.a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/**
 * @param {string} props.color - the planet's colour
 * @param {number} props.radius - the ball's radius
 * @param {Object} props.handlers - pointer handlers for the whole body
 */
export default function HalfBuiltPlanetBody({ color, radius, handlers }) {
  const spin = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);
  const texture = useMemo(() => createStarTexture(), []);
  const plates = useMemo(() => buildPlates(), []);
  const shell = useMemo(() => buildShell(color, plates), [color, plates]);
  const core = useMemo(() => buildCore(color), [color]);
  const halo = useMemo(() => buildHalo(color), [color]);
  const sparks = useMemo(() => buildSparks(texture, plates, radius), [texture, plates, radius]);

  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(() => () => plates.texture.dispose(), [plates]);
  useEffect(() => () => shell.dispose(), [shell]);
  useEffect(() => () => core.dispose(), [core]);
  useEffect(() => () => halo.dispose(), [halo]);
  useEffect(
    () => () => {
      sparks.geometry.dispose();
      sparks.material.dispose();
    },
    [sparks],
  );

  useFrame(({ clock }) => {
    if (still) return;
    const time = clock.elapsedTime;
    shell.uniforms.uTime.value = time;
    sparks.material.uniforms.uTime.value = time;
    if (spin.current) spin.current.rotation.y = time * HALF_BUILT_PLANET_TURN_SPEED;
  });

  return (
    <group rotation={[0.3, 0, 0.18]}>
      <group ref={spin}>
        {/* The skin takes the pointer for the whole body. */}
        <mesh material={shell} {...handlers}>
          <sphereGeometry args={[radius, 64, 40]} />
        </mesh>
        <mesh material={core} raycast={() => null}>
          <sphereGeometry args={[radius * HALF_BUILT_PLANET_CORE_SIZE, 32, 20]} />
        </mesh>
        <points
          geometry={sparks.geometry}
          material={sparks.material}
          frustumCulled={false}
          raycast={() => null}
        />
      </group>
      <mesh material={halo} raycast={() => null}>
        <sphereGeometry args={[radius * HALF_BUILT_PLANET_HALO_REACH, 48, 32]} />
      </mesh>
    </group>
  );
}
