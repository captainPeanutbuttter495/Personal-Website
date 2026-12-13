// src/planets/pokeshop/NightSky.jsx
// Everything far away: the evening sky in flat bands of colour that dither
// into one another, square stars, a pixel moon, and two lines of far hills
// with stepped tops. It is always dusk going into night here.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { seededRandom } from "../../shared/seededRandom";
import { paintPixels } from "../../shared/pixelArt";
import { MOON_DIRECTION } from "./skyDirection";
import {
  FAR_HILLS,
  MOON_BRIGHTNESS,
  MOON_COLOR,
  MOON_SIZE,
  SKY_BANDS,
  SKY_MOON_GLOW,
  SKY_MOON_GLOW_COLOR,
  STAR_BRIGHTNESS,
  STAR_COUNT,
  STAR_SIZE,
} from "./tuning";

// Distances from the middle of the meadow. All inside the camera's far plane.
const SKY_RADIUS = 800;
const STAR_DISTANCE = 760;
const MOON_DISTANCE = 720;

const MOON_RADIUS = Math.tan(THREE.MathUtils.degToRad(MOON_SIZE)) * MOON_DISTANCE;
const MOON_POSITION = MOON_DIRECTION.clone().multiplyScalar(MOON_DISTANCE);

const faceOrigin = (object) => object.lookAt(0, 0, 0);

/* ---------------- sky ---------------- */

function buildSky() {
  const geometry = new THREE.SphereGeometry(SKY_RADIUS, 32, 24);
  const material = new THREE.ShaderMaterial({
    defines: { BANDS: SKY_BANDS.length },
    uniforms: {
      uHeights: { value: SKY_BANDS.map(([degrees]) => degrees) },
      uColors: { value: SKY_BANDS.map(([, color]) => new THREE.Color(color)) },
      uMoon: { value: MOON_DIRECTION },
      uGlowColor: { value: new THREE.Color(SKY_MOON_GLOW_COLOR) },
      uGlow: { value: SKY_MOON_GLOW },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;

      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uHeights[BANDS];
      uniform vec3 uColors[BANDS];
      uniform vec3 uMoon, uGlowColor;
      uniform float uGlow;
      varying vec3 vDirection;

      void main() {
        vec3 direction = normalize(vDirection);
        float degreesUp = degrees(asin(clamp(direction.y, 0.0, 1.0)));

        // A checkerboard of three-pixel squares, for dithering.
        vec2 cell = floor(gl_FragCoord.xy / 3.0);
        float checker = mod(cell.x + cell.y, 2.0);

        // The band this height is in. Near its top, every other square
        // takes the next band's colour, so one band dithers into the next.
        vec3 color = uColors[BANDS - 1];
        for (int i = 0; i < BANDS - 1; i++) {
          if (degreesUp >= uHeights[i] && degreesUp < uHeights[i + 1]) {
            float through = (degreesUp - uHeights[i]) / (uHeights[i + 1] - uHeights[i]);
            color = through > 0.62 && checker > 0.5 ? uColors[i + 1] : uColors[i];
          }
        }

        // The sky is a little lighter close round the moon, in three steps.
        float near = max(dot(direction, uMoon), 0.0);
        color += uGlowColor * uGlow * floor(pow(near, 90.0) * 3.0 + checker * 0.5) / 3.0;

        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });

  return { geometry, material };
}

/* ---------------- stars ---------------- */

function buildStars() {
  const positions = new Float32Array(STAR_COUNT * 3);
  const colors = new Float32Array(STAR_COUNT * 3);
  const sizes = new Float32Array(STAR_COUNT);
  const phases = new Float32Array(STAR_COUNT);

  const cold = new THREE.Color("#BFD4FF");
  const warm = new THREE.Color("#FFE6C4");
  const color = new THREE.Color();
  const direction = new THREE.Vector3();
  const moonEdge = Math.cos(THREE.MathUtils.degToRad(MOON_SIZE * 2));

  for (let i = 0; i < STAR_COUNT; i++) {
    // Evenly over the half of the sky above the horizon.
    const height = Math.random();
    const ring = Math.sqrt(1 - height * height);
    const around = Math.random() * Math.PI * 2;
    direction.set(Math.cos(around) * ring, height, Math.sin(around) * ring);
    direction.toArray(positions, i * 3);
    positions[i * 3] *= STAR_DISTANCE;
    positions[i * 3 + 1] *= STAR_DISTANCE;
    positions[i * 3 + 2] *= STAR_DISTANCE;

    // Fainter low down, where the sky is still light, and none on the moon.
    let brightness = STAR_BRIGHTNESS * (0.4 + 0.6 * Math.random());
    brightness *= THREE.MathUtils.smoothstep(height, 0.05, 0.4);
    if (direction.dot(MOON_DIRECTION) > moonEdge) brightness = 0;

    color.copy(cold).lerp(warm, Math.random()).multiplyScalar(brightness);
    color.toArray(colors, i * 3);

    // Most stars are one size; a few are larger.
    sizes[i] = Math.random() < 0.12 ? STAR_SIZE : Math.max(1, STAR_SIZE - 1);
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize, aPhase;
      uniform float uTime, uPixelRatio;
      varying vec3 vColor;

      void main() {
        // A star is at one brightness or the other, never between.
        float dim = step(0.6, sin(uTime * (0.5 + aPhase) + aPhase * 60.0));
        vColor = aColor * (1.0 - 0.45 * dim);
        gl_PointSize = aSize * uPixelRatio;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;

      void main() {
        gl_FragColor = vec4(vColor, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/* ---------------- moon ---------------- */

const MOON_PIXELS = 32;
// Its craters: x, y and radius, in pixels.
const CRATERS = [
  [10, 11, 3.2],
  [20, 19, 4.2],
  [13, 23, 2.2],
  [22, 9, 2.2],
  [7, 18, 1.6],
];

function buildMoon() {
  const middle = (MOON_PIXELS - 1) / 2;
  const texture = paintPixels(MOON_PIXELS, MOON_PIXELS, (x, y) => {
    const fromMiddle = Math.hypot(x - middle, y - middle);
    if (fromMiddle > middle) return null;
    if (CRATERS.some(([cx, cy, radius]) => Math.hypot(x - cx, y - cy) < radius)) {
      return [200, 190, 170];
    }
    // A darker rim down its lower right side.
    if (fromMiddle > middle - 2.5 && x + y > MOON_PIXELS) return [225, 216, 196];
    return [255, 255, 255];
  });

  const material = new THREE.MeshBasicMaterial({
    map: texture,
    color: new THREE.Color(MOON_COLOR).multiplyScalar(MOON_BRIGHTNESS),
    alphaTest: 0.5,
    fog: false,
  });

  return { texture, material };
}

/* ---------------- far hills ---------------- */

const HILL_COLUMNS = 150;
const HILL_STEP = 5; // the tops go up and down in steps of this
const HILL_FOOT = -6;

function buildHills({ distance, height, color, seed }) {
  const random = seededRandom(seed);
  // Whole-number wave counts, so the skyline joins up where the circle closes.
  const waves = [3, 7, 13, 23].map((count, i) => ({
    count,
    size: 0.5 ** i,
    shift: random() * Math.PI * 2,
  }));
  const total = waves.reduce((sum, wave) => sum + wave.size, 0);

  const positions = [];
  const indices = [];

  for (let column = 0; column < HILL_COLUMNS; column++) {
    const from = (column / HILL_COLUMNS) * Math.PI * 2;
    const to = ((column + 1) / HILL_COLUMNS) * Math.PI * 2;
    let skyline = 0;
    for (const wave of waves) {
      skyline += wave.size * (1 - Math.abs(Math.sin(wave.count * from * 0.5 + wave.shift)));
    }
    // Each column has a flat top, at a whole number of steps.
    const top =
      Math.round((height * (0.3 + (0.7 * skyline) / total)) / HILL_STEP) * HILL_STEP;

    const first = positions.length / 3;
    for (const angle of [from, to]) {
      const x = Math.sin(angle) * distance;
      const z = -Math.cos(angle) * distance;
      positions.push(x, HILL_FOOT, z, x, top, z);
    }
    indices.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);

  const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  return { geometry, material };
}

/* ---------------- all of it ---------------- */

/**
 * @param {boolean} props.still - the stars do not flicker (reduced motion)
 */
export default function NightSky({ still = false }) {
  const sky = useMemo(() => buildSky(), []);
  const stars = useMemo(() => buildStars(), []);
  const moon = useMemo(() => buildMoon(), []);
  const hills = useMemo(() => FAR_HILLS.map(buildHills), []);

  useEffect(
    () => () => {
      sky.geometry.dispose();
      sky.material.dispose();
      stars.geometry.dispose();
      stars.material.dispose();
      moon.texture.dispose();
      moon.material.dispose();
      for (const hill of hills) {
        hill.geometry.dispose();
        hill.material.dispose();
      }
    },
    [sky, stars, moon, hills],
  );

  useFrame(({ clock, gl }) => {
    const { uniforms } = stars.material;
    if (!still) uniforms.uTime.value = clock.elapsedTime;
    uniforms.uPixelRatio.value = gl.getPixelRatio();
  });

  return (
    <>
      <mesh
        geometry={sky.geometry}
        material={sky.material}
        renderOrder={-10}
        frustumCulled={false}
      />
      <points geometry={stars.geometry} material={stars.material} frustumCulled={false} />

      <mesh position={MOON_POSITION} material={moon.material} onUpdate={faceOrigin}>
        <planeGeometry args={[MOON_RADIUS * 2, MOON_RADIUS * 2]} />
      </mesh>

      {hills.map((hill, i) => (
        <mesh
          key={i}
          geometry={hill.geometry}
          material={hill.material}
          frustumCulled={false}
        />
      ))}
    </>
  );
}
