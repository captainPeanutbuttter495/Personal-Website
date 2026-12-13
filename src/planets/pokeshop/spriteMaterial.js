// src/planets/pokeshop/spriteMaterial.js
// How every flat pixel sprite in the meadow is drawn: standing upright on
// its foot and turned to face the camera, with hard pixels, seen through the
// colour of the evening except for its lit pixels, which glow. Grass and
// flowers also sway, shake where something rustles, and bend under the bell's
// ring of light.
//
// One sprite is a mesh of SPRITE_GEOMETRY whose scale is its width and height
// and whose position is where its foot stands. Many alike are one instanced
// mesh, each with a frame, a facing and a phase in `aLook`.
import * as THREE from "three";

import {
  NIGHT_BRIGHTNESS,
  NIGHT_TINT,
  PIXEL,
  RING_BEND,
  RING_WIDTH,
  RUSTLE_REACH,
  SPRITE_GLOW,
} from "./tuning";

export const RUSTLE_SLOTS = 8; // places the grass can shake at once

// Set once a frame by the scene, and read by every sprite's material.
export const shared = {
  uTime: { value: 0 },
  uTint: {
    value: new THREE.Color(NIGHT_TINT).multiplyScalar(NIGHT_BRIGHTNESS),
  },
  // x, z and how hard, for each place the grass shakes.
  uRustles: {
    value: Array.from({ length: RUSTLE_SLOTS }, () => new THREE.Vector3()),
  },
  // The ring of light from the bell: x and z of its middle, how wide it has
  // grown, and how strong it still is.
  uRing: { value: new THREE.Vector4(0, 0, -1000, 0) },
};

/** A unit square standing on its bottom edge. */
function createQuad() {
  return new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
}

export const SPRITE_GEOMETRY = createQuad();

/** The same square for an instanced mesh of `count` sprites, with their looks. */
export function createInstancedQuad(count) {
  const geometry = createQuad();
  const looks = new THREE.InstancedBufferAttribute(
    new Float32Array(count * 4),
    4,
  );
  geometry.setAttribute("aLook", looks);
  return { geometry, looks };
}

const float = (value) => value.toFixed(4);

const VERTEX = /* glsl */ `
  uniform float uTime, uFrames, uFrame, uFlip, uSway;
  uniform vec3 uRustles[RUSTLE_SLOTS];
  uniform vec4 uRing;
  #ifdef USE_INSTANCING
    attribute vec4 aLook; // frame, facing (1 or -1), phase, unused
  #endif
  varying vec2 vUv;

  void main() {
    #ifdef USE_INSTANCING
      mat4 world = modelMatrix * instanceMatrix;
      float frame = aLook.x;
      float flip = aLook.y;
      float phase = aLook.z;
    #else
      mat4 world = modelMatrix;
      float frame = uFrame;
      float flip = uFlip;
      float phase = 0.0;
    #endif

    // Upright, and turned about its foot to face the camera.
    vec3 foot = world[3].xyz;
    vec2 size = vec2(length(world[0].xyz), length(world[1].xyz));
    vec3 right = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
    vec3 spot = foot + right * position.x * size.x + vec3(0.0, position.y * size.y, 0.0);

    #ifdef SWAY
      float lean = sin(uTime * 1.1 + phase * 6.283 + foot.x * 0.21 + foot.z * 0.17) * uSway;
      for (int i = 0; i < RUSTLE_SLOTS; i++) {
        vec3 rustle = uRustles[i];
        float near = 1.0 - smoothstep(0.0, RUSTLE_REACH, distance(foot.xz, rustle.xy));
        lean += near * rustle.z * sin(uTime * 30.0 + phase * 40.0);
      }
      // The tip moves by whole pixels, as a sprite's would.
      lean = floor(lean / PIXEL_STEP + 0.5) * PIXEL_STEP;
      spot += right * lean * position.y;

      vec2 fromBell = foot.xz - uRing.xy;
      float wave = exp(-pow((length(fromBell) - uRing.z) / RING_WIDTH, 2.0)) * uRing.w;
      spot.xz += normalize(fromBell + 0.0001) * wave * RING_BEND * position.y;
    #endif

    float across = flip > 0.0 ? uv.x : 1.0 - uv.x;
    vUv = vec2((frame + across * 0.998 + 0.001) / uFrames, uv.y);
    gl_Position = projectionMatrix * viewMatrix * vec4(spot, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uTint;
  uniform float uGlow;
  varying vec2 vUv;

  void main() {
    vec4 pixel = texture2D(uMap, vUv);
    if (pixel.a < 0.5) discard;
    float lit = step(pixel.a, 0.9); // see pixelArt.js
    gl_FragColor = vec4(pixel.rgb * mix(uTint, vec3(uGlow), lit), 1.0);
  }
`;

/**
 * @param {Object} sheet - from createSheet
 * @param {number} options.sway - how far the top leans in the breeze, in
 *   world units; 0 for a thing that does not sway
 * @param {number} options.glow - brightness of its lit pixels
 */
export function createSpriteMaterial(sheet, { sway = 0, glow = SPRITE_GLOW } = {}) {
  return new THREE.ShaderMaterial({
    defines: {
      RUSTLE_SLOTS,
      RUSTLE_REACH: float(RUSTLE_REACH),
      RING_WIDTH: float(RING_WIDTH),
      RING_BEND: float(RING_BEND),
      PIXEL_STEP: float(PIXEL),
      ...(sway > 0 && { SWAY: "" }),
    },
    uniforms: {
      uTime: shared.uTime,
      uTint: shared.uTint,
      uRustles: shared.uRustles,
      uRing: shared.uRing,
      uMap: { value: sheet.texture },
      uFrames: { value: sheet.frames },
      uFrame: { value: 0 },
      uFlip: { value: 1 },
      uSway: { value: sway },
      uGlow: { value: glow },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    side: THREE.DoubleSide,
  });
}

/** Sprites are never clicked: the things under them are. */
export const noRaycast = () => null;

// Scratch values for which way a sprite should face.
const cameraRight = new THREE.Vector3();

/**
 * Which way a sprite drawn facing left should face, for a thing heading
 * along (dx, dz) on the ground: 1 as drawn, -1 mirrored. `current` is kept
 * when it is heading almost straight at the camera or away.
 */
export function facing(camera, dx, dz, current = 1) {
  cameraRight.setFromMatrixColumn(camera.matrixWorld, 0);
  const across = dx * cameraRight.x + dz * cameraRight.z;
  if (across > 0.12) return -1;
  if (across < -0.12) return 1;
  return current;
}
