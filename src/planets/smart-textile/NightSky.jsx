// src/planets/smart-textile/NightSky.jsx
// Everything far away: the night sky, its stars, the moon with its halo, and
// the mountain ridges along the horizon. All of it is mirrored in the pond.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { seededRandom } from "../../shared/seededRandom";
import { createStarTexture } from "../../shared/starTexture";
import { MOON_DIRECTION } from "./skyDirection";
import {
  MOON_BRIGHTNESS,
  MOON_COLOR,
  MOON_HALO_COLOR,
  MOON_HALO_SIZE,
  MOON_HALO_STRENGTH,
  MOON_SIZE,
  MOUNTAIN_RIDGES,
  PEAK_AZIMUTH,
  PEAK_HEIGHT,
  PEAK_SNOW_COLOR,
  PEAK_SNOW_LINE,
  PEAK_WIDTH,
  SKY_HORIZON_COLOR,
  SKY_MID_COLOR,
  SKY_MOON_GLOW,
  SKY_TOP_COLOR,
  STAR_BRIGHTNESS,
  STAR_COUNT,
  STAR_SIZE,
} from "./tuning";

// Distances from the middle of the island. All inside the camera's far plane.
const SKY_RADIUS = 900;
const STAR_DISTANCE = 860;
const MOON_DISTANCE = 820;

const MOON_RADIUS =
  Math.tan(THREE.MathUtils.degToRad(MOON_SIZE)) * MOON_DISTANCE;
const MOON_POSITION = MOON_DIRECTION.clone().multiplyScalar(MOON_DISTANCE);
// The halo hangs just behind the moon, so the disc covers its middle.
const HALO_POSITION = MOON_DIRECTION.clone().multiplyScalar(MOON_DISTANCE + 10);

const faceOrigin = (object) => object.lookAt(0, 0, 0);

/* ---------------- sky ---------------- */

function buildSky() {
  const geometry = new THREE.SphereGeometry(SKY_RADIUS, 32, 24);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: new THREE.Color(SKY_TOP_COLOR) },
      uMid: { value: new THREE.Color(SKY_MID_COLOR) },
      uHorizon: { value: new THREE.Color(SKY_HORIZON_COLOR) },
      uMoon: { value: MOON_DIRECTION },
      uGlowColor: { value: new THREE.Color(MOON_HALO_COLOR) },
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
      uniform vec3 uTop, uMid, uHorizon, uMoon, uGlowColor;
      uniform float uGlow;
      varying vec3 vDirection;

      void main() {
        vec3 direction = normalize(vDirection);
        // Below the horizon the sky keeps its horizon colour.
        float height = max(direction.y, 0.0);

        vec3 color = mix(uHorizon, uMid, smoothstep(0.0, 0.24, height));
        color = mix(color, uTop, smoothstep(0.16, 0.8, height));

        // The sky is lighter round the moon: a tight glow and a wide one.
        float near = max(dot(direction, uMoon), 0.0);
        color += uGlowColor * uGlow * (pow(near, 48.0) * 0.55 + pow(near, 6.0) * 0.16);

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
  const moonEdge = Math.cos(THREE.MathUtils.degToRad(MOON_SIZE * 2.5));

  for (let i = 0; i < STAR_COUNT; i++) {
    // Evenly over the half of the sky above the horizon.
    const height = Math.random();
    const ring = Math.sqrt(1 - height * height);
    const around = Math.random() * Math.PI * 2;
    direction.set(Math.cos(around) * ring, height, Math.sin(around) * ring);

    positions[i * 3] = direction.x * STAR_DISTANCE;
    positions[i * 3 + 1] = direction.y * STAR_DISTANCE;
    positions[i * 3 + 2] = direction.z * STAR_DISTANCE;

    // Fainter in the haze near the horizon and in the glare round the moon.
    let brightness = STAR_BRIGHTNESS * (0.35 + 0.65 * Math.random());
    brightness *= THREE.MathUtils.smoothstep(height, 0.02, 0.3);
    if (direction.dot(MOON_DIRECTION) > moonEdge) brightness *= 0.25;

    color.copy(cold).lerp(warm, Math.random()).multiplyScalar(brightness);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    // Most stars are small; a few are large.
    sizes[i] = STAR_SIZE * (0.45 + 0.55 * Math.random() ** 3);
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const texture = createStarTexture();
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uTexture: { value: texture },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize, aPhase;
      uniform float uTime, uPixelRatio;
      varying vec3 vColor;

      void main() {
        float twinkle = 0.75 + 0.25 * sin(uTime * (0.6 + aPhase) + aPhase * 6.283);
        vColor = aColor * twinkle;
        // The soft dot's texture fades out toward its edge, so the point is
        // drawn larger than the star looks.
        gl_PointSize = aSize * 2.5 * uPixelRatio;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexture;
      varying vec3 vColor;

      void main() {
        vec4 dot = texture2D(uTexture, gl_PointCoord);
        gl_FragColor = vec4(vColor * dot.rgb, dot.a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material, texture };
}

/* ---------------- moon ---------------- */

/** The moon's face: pale, with a few grey seas, darker toward its edge. */
function createMoonTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const random = seededRandom(5);

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 14; i++) {
    const x = size * (0.2 + random() * 0.6);
    const y = size * (0.2 + random() * 0.6);
    const radius = size * (0.05 + random() * 0.13);
    const sea = ctx.createRadialGradient(x, y, 0, x, y, radius);
    sea.addColorStop(0, "rgba(150, 150, 165, 0.3)");
    sea.addColorStop(1, "rgba(150, 150, 165, 0)");
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, size, size);
  }

  const half = size / 2;
  const edge = ctx.createRadialGradient(half, half, half * 0.55, half, half, half);
  edge.addColorStop(0, "rgba(120, 110, 130, 0)");
  edge.addColorStop(1, "rgba(120, 110, 130, 0.3)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildMoon() {
  const texture = createMoonTexture();
  const disc = new THREE.MeshBasicMaterial({
    map: texture,
    color: new THREE.Color(MOON_COLOR).multiplyScalar(MOON_BRIGHTNESS),
    fog: false,
  });

  const halo = new THREE.ShaderMaterial({
    uniforms: {
      uColor: {
        value: new THREE.Color(MOON_HALO_COLOR).multiplyScalar(
          MOON_HALO_STRENGTH,
        ),
      },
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
      varying vec2 vUv;

      void main() {
        float fromCentre = length(vUv - 0.5) * 2.0;
        float glow = pow(max(1.0 - fromCentre, 0.0), 2.6);
        gl_FragColor = vec4(uColor * glow, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { texture, disc, halo };
}

/* ---------------- mountains ---------------- */

const RIDGE_COLUMNS = 480;
const RIDGE_FOOT = -4; // below the water, so no gap shows at the waterline

/** A ridge's skyline: its height at each angle round the horizon, 0 to 1. */
function createSkyline(seed) {
  const random = seededRandom(seed);
  // Whole-number wave counts, so the skyline joins up where the circle closes.
  const waves = [3, 7, 13, 23, 41].map((count, i) => ({
    count,
    size: 0.5 ** i,
    shift: random() * Math.PI * 2,
  }));
  const total = waves.reduce((sum, wave) => sum + wave.size, 0);

  return (angle) => {
    let height = 0;
    for (const wave of waves) {
      // Folding the wave over gives sharp crests instead of round hills.
      height +=
        wave.size * (1 - Math.abs(Math.sin(wave.count * angle * 0.5 + wave.shift)));
    }
    return height / total;
  };
}

/** The great peak's height at an angle: steep, hollow sides and a flat top. */
function peakHeightAt(angle) {
  const centre = THREE.MathUtils.degToRad(PEAK_AZIMUTH);
  const width = THREE.MathUtils.degToRad(PEAK_WIDTH);
  let away = Math.abs(angle - centre);
  away = Math.min(away, Math.PI * 2 - away) / width;
  if (away >= 1) return 0;
  return (PEAK_HEIGHT * Math.min((1 - away) ** 1.8, 0.9)) / 0.9;
}

function buildRidge({ distance, height, color, seed }, withPeak) {
  const skyline = createSkyline(seed);
  const positions = [];
  const rises = []; // 0 at the foot of a column, 1 at its top
  const snows = []; // height as a share of the great peak's; 0 off the peak
  const angles = [];
  const indices = [];

  for (let column = 0; column <= RIDGE_COLUMNS; column++) {
    const angle = (column / RIDGE_COLUMNS) * Math.PI * 2;
    const peak = withPeak ? peakHeightAt(angle) : 0;
    const top = Math.max(height * (0.3 + 0.7 * skyline(angle)), peak);
    // Same turn as skyDirection: angle 0 is behind the tree.
    const x = Math.sin(angle) * distance;
    const z = -Math.cos(angle) * distance;

    positions.push(x, RIDGE_FOOT, z, x, top, z);
    rises.push(0, 1);
    snows.push(0, peak > 0 ? top / PEAK_HEIGHT : 0);
    angles.push(angle, angle);

    if (column < RIDGE_COLUMNS) {
      const i = column * 2;
      indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aRise", new THREE.Float32BufferAttribute(rises, 1));
  geometry.setAttribute("aSnow", new THREE.Float32BufferAttribute(snows, 1));
  geometry.setAttribute("aAngle", new THREE.Float32BufferAttribute(angles, 1));
  geometry.setIndex(indices);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uHaze: { value: new THREE.Color(SKY_HORIZON_COLOR) },
      uSnow: { value: new THREE.Color(PEAK_SNOW_COLOR) },
      uSnowLine: { value: PEAK_SNOW_LINE },
    },
    vertexShader: /* glsl */ `
      attribute float aRise, aSnow, aAngle;
      varying float vRise, vSnow, vAngle;

      void main() {
        vRise = aRise;
        vSnow = aSnow;
        vAngle = aAngle;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uHaze, uSnow;
      uniform float uSnowLine;
      varying float vRise, vSnow, vAngle;

      void main() {
        // Mist lies along the foot of the ridge.
        vec3 color = mix(uColor, uHaze, 0.3 * (1.0 - smoothstep(0.0, 0.6, vRise)));

        // The snow's lower edge is ragged, running down the gullies.
        float ragged = 0.05 * sin(vAngle * 140.0) + 0.03 * sin(vAngle * 330.0);
        color = mix(color, uSnow, smoothstep(0.0, 0.025, vSnow + ragged - uSnowLine));

        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });

  return { geometry, material };
}

/* ---------------- all of it ---------------- */

/**
 * @param {boolean} props.still - no twinkling (reduced motion)
 */
export default function NightSky({ still = false }) {
  const sky = useMemo(() => buildSky(), []);
  const stars = useMemo(() => buildStars(), []);
  const moon = useMemo(() => buildMoon(), []);
  const ridges = useMemo(
    () =>
      MOUNTAIN_RIDGES.map((ridge, i) =>
        buildRidge(ridge, i === MOUNTAIN_RIDGES.length - 1),
      ),
    [],
  );

  useEffect(
    () => () => {
      sky.geometry.dispose();
      sky.material.dispose();
      stars.geometry.dispose();
      stars.material.dispose();
      stars.texture.dispose();
      moon.texture.dispose();
      moon.disc.dispose();
      moon.halo.dispose();
      for (const ridge of ridges) {
        ridge.geometry.dispose();
        ridge.material.dispose();
      }
    },
    [sky, stars, moon, ridges],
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
      <points
        geometry={stars.geometry}
        material={stars.material}
        frustumCulled={false}
      />

      <mesh position={MOON_POSITION} material={moon.disc} onUpdate={faceOrigin}>
        <circleGeometry args={[MOON_RADIUS, 64]} />
      </mesh>
      <mesh position={HALO_POSITION} material={moon.halo} onUpdate={faceOrigin}>
        <planeGeometry
          args={[MOON_RADIUS * MOON_HALO_SIZE * 2, MOON_RADIUS * MOON_HALO_SIZE * 2]}
        />
      </mesh>

      {ridges.map((ridge, i) => (
        <mesh
          key={i}
          geometry={ridge.geometry}
          material={ridge.material}
          frustumCulled={false}
        />
      ))}
    </>
  );
}
