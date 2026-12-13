// src/planets/about-me/NightSky.jsx
// The night sky: a soft grey-blue that deepens to blue along the horizon,
// and the stars, with a band of them lying across it like the Milky Way.
// All of it is mirrored in the sea.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { createStarTexture } from "../../shared/starTexture";
import {
  SKY_BRIGHTNESS,
  SKY_COLORS,
  STAR_BAND_SHARE,
  STAR_BAND_TILT,
  STAR_BAND_WIDTH,
  STAR_BRIGHTNESS,
  STAR_COUNT,
  STAR_SIZE,
} from "./tuning";

const { smoothstep } = THREE.MathUtils;

// Distances from the middle of the island. Both inside the camera's far
// plane, and outside everything else in the sky.
const SKY_RADIUS = 4700;
const STAR_DISTANCE = 4500;

/* ---------------- sky ---------------- */

function buildSky() {
  const geometry = new THREE.SphereGeometry(SKY_RADIUS, 32, 24);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uHeights: { value: SKY_COLORS.map(([height]) => height) },
      uColors: {
        value: SKY_COLORS.map(([, color]) =>
          new THREE.Color(color).multiplyScalar(SKY_BRIGHTNESS),
        ),
      },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;

      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uHeights[${SKY_COLORS.length}];
      uniform vec3 uColors[${SKY_COLORS.length}];
      varying vec3 vDirection;

      void main() {
        vec3 direction = normalize(vDirection);
        // Degrees above the horizon. Below it the sky keeps its horizon colour.
        float height = degrees(asin(clamp(direction.y, 0.0, 1.0)));

        // From each colour to the next, in turn, as far as this height goes.
        vec3 color = uColors[0];
        for (int i = 1; i < ${SKY_COLORS.length}; i++) {
          float along = (height - uHeights[i - 1]) / (uHeights[i] - uHeights[i - 1]);
          color = mix(color, uColors[i], clamp(along, 0.0, 1.0));
        }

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

  // The band of stars lies in a plane that leans over from the horizon.
  const tilt = THREE.MathUtils.degToRad(STAR_BAND_TILT);
  const bandX = new THREE.Vector3(1, 0, 0);
  const bandY = new THREE.Vector3(0, Math.sin(tilt), -Math.cos(tilt));
  const bandOut = new THREE.Vector3().crossVectors(bandX, bandY);

  for (let i = 0; i < STAR_COUNT; i++) {
    const inBand = Math.random() < STAR_BAND_SHARE;

    if (inBand) {
      // Along the band's half circle above the horizon, a little to one
      // side of it or the other.
      const along = Math.random() * Math.PI;
      const off = (Math.random() + Math.random() - 1) * STAR_BAND_WIDTH;
      direction
        .copy(bandX)
        .multiplyScalar(Math.cos(along))
        .addScaledVector(bandY, Math.sin(along))
        .addScaledVector(bandOut, off)
        .normalize();
      direction.y = Math.abs(direction.y);
    } else {
      // Evenly over the half of the sky above the horizon.
      const height = Math.random();
      const ring = Math.sqrt(1 - height * height);
      const around = Math.random() * Math.PI * 2;
      direction.set(Math.cos(around) * ring, height, Math.sin(around) * ring);
    }

    positions[i * 3] = direction.x * STAR_DISTANCE;
    positions[i * 3 + 1] = direction.y * STAR_DISTANCE;
    positions[i * 3 + 2] = direction.z * STAR_DISTANCE;

    // Fainter in the haze near the horizon. The band's stars are fainter and
    // many, so it reads as a glow.
    let brightness = STAR_BRIGHTNESS * (0.35 + 0.65 * Math.random());
    brightness *= smoothstep(direction.y, 0.02, 0.3);
    if (inBand) brightness *= 0.7;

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
        vec4 speck = texture2D(uTexture, gl_PointCoord);
        gl_FragColor = vec4(vColor * speck.rgb, speck.a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material, texture };
}

/* ---------------- all of it ---------------- */

/**
 * @param {boolean} props.still - no twinkling (reduced motion)
 */
export default function NightSky({ still = false }) {
  const sky = useMemo(() => buildSky(), []);
  const stars = useMemo(() => buildStars(), []);

  useEffect(
    () => () => {
      sky.geometry.dispose();
      sky.material.dispose();
      stars.geometry.dispose();
      stars.material.dispose();
      stars.texture.dispose();
    },
    [sky, stars],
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
    </>
  );
}
