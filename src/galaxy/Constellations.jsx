// src/galaxy/Constellations.jsx
// Constellations in the far sky: bright stars joined by thin lines into the
// figures of real constellations, set behind the starfield all the way round
// the galaxy.
import { Line } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  CONSTELLATION_DISTANCE,
  CONSTELLATION_DRIFT_SPEED,
  CONSTELLATION_LINE_COLOR,
  CONSTELLATION_LINE_OPACITY,
  CONSTELLATION_LINE_WIDTH,
  CONSTELLATION_SIZE,
  CONSTELLATION_STAR_BRIGHTNESS,
  CONSTELLATION_STAR_COLOR,
  CONSTELLATION_STAR_SIZE,
} from "./tuning";

/* ------------------------------------------------------------
   The figures. Each is drawn flat, as it looks from the ground:

     at    - where it sits in the sky: [degrees round, degrees up]
     stars - [x, y, brightness], x to the right and y up; brightness
             is about 0.5 (faint) to 1.6 (the star it is known for)
     lines - pairs of star numbers to join (the first star is 0)

   The star layouts are simplified sketches of the real ones,
   apart from the made-up figures marked below.
   ------------------------------------------------------------ */
const FIGURES = [
  {
    name: "Orion",
    at: [0, 16],
    stars: [
      [-1.0, 1.6, 1.6], // 0 Betelgeuse
      [0.9, 1.5, 1.1], // 1 Bellatrix
      [0.45, 0.15, 1.0], // 2 Mintaka  (belt)
      [0.0, 0.0, 1.0], // 3 Alnilam  (belt)
      [-0.45, -0.15, 1.0], // 4 Alnitak  (belt)
      [-0.8, -1.7, 0.9], // 5 Saiph
      [1.1, -1.6, 1.6], // 6 Rigel
      [0.0, 2.2, 0.6], // 7 Meissa
    ],
    lines: [
      [0, 7],
      [7, 1],
      [0, 4],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 6],
    ],
  },
  {
    name: "Big Dipper",
    at: [48, 38],
    stars: [
      [2.0, 0.9, 1.3], // 0 Dubhe
      [2.0, 0.0, 1.1], // 1 Merak
      [0.9, -0.2, 1.0], // 2 Phecda
      [0.7, 0.5, 0.7], // 3 Megrez
      [-0.3, 0.7, 1.2], // 4 Alioth
      [-1.2, 0.95, 1.1], // 5 Mizar
      [-2.2, 0.5, 1.2], // 6 Alkaid
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  // The next two are made up, not real constellations.
  {
    name: "The Rocket",
    at: [95, 22],
    stars: [
      [0.93, 1.99, 1.4], // 0 nose
      [0.97, 0.65, 0.8], // 1
      [0.21, -0.98, 0.8], // 2
      [0.46, -2.09, 1.0], // 3 right fin
      [-0.24, -1.21, 0.6], // 4
      [-0.78, -0.96, 0.6], // 5
      [-1.90, -0.99, 1.0], // 6 left fin
      [-0.88, -0.47, 0.8], // 7
      [-0.12, 1.16, 0.8], // 8
      [-0.97, -2.08, 1.1], // 9 tip of the flame
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 0],
      [4, 9],
      [5, 9],
    ],
  },
  {
    name: "The Fish",
    at: [140, 44],
    stars: [
      [2.0, 0.0, 1.3], // 0 nose
      [0.6, 0.9, 0.9], // 1 back
      [-1.0, 0.0, 0.8], // 2 where the tail joins
      [0.6, -0.8, 0.9], // 3 belly
      [-2.0, 0.8, 1.0], // 4 tail, top
      [-2.0, -0.9, 1.0], // 5 tail, bottom
      [1.2, 0.2, 0.6], // 6 eye (not joined to anything)
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [2, 4],
      [4, 5],
      [5, 2],
    ],
  },
  {
    name: "Scorpius",
    at: [185, 14],
    stars: [
      [1.9, 1.5, 0.9], // 0 Graffias
      [2.1, 1.0, 1.0], // 1 Dschubba
      [2.0, 0.5, 0.8], // 2 Pi Scorpii
      [1.3, 0.7, 0.7], // 3 Sigma Scorpii
      [1.0, 0.4, 1.6], // 4 Antares
      [0.7, 0.0, 0.7], // 5 Tau Scorpii
      [0.3, -0.9, 1.0], // 6 Epsilon Scorpii
      [0.2, -1.6, 0.7], // 7 Mu Scorpii
      [0.0, -2.1, 0.7], // 8 Zeta Scorpii
      [-0.6, -2.4, 0.7], // 9 Eta Scorpii
      [-1.4, -2.2, 1.0], // 10 Theta Scorpii
      [-1.8, -1.7, 0.7], // 11 Iota Scorpii
      [-1.7, -1.2, 0.8], // 12 Kappa Scorpii
      [-1.4, -1.0, 1.2], // 13 Shaula
    ],
    lines: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 11],
      [11, 12],
      [12, 13],
    ],
  },
  {
    name: "Leo",
    at: [232, 34],
    stars: [
      [1.6, -0.8, 1.5], // 0 Regulus
      [1.5, 0.0, 0.7], // 1 Eta Leonis
      [1.1, 0.5, 1.1], // 2 Algieba
      [1.3, 1.1, 0.7], // 3 Zeta Leonis
      [1.9, 1.5, 0.6], // 4 Mu Leonis
      [2.3, 1.1, 0.8], // 5 Epsilon Leonis
      [-2.2, -0.5, 1.2], // 6 Denebola
      [-1.3, 0.3, 0.9], // 7 Zosma
      [-1.2, -0.5, 0.8], // 8 Chertan
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 7],
      [7, 6],
      [6, 8],
      [8, 0],
    ],
  },
  {
    name: "Lyra",
    at: [278, 50],
    stars: [
      [0.3, 1.5, 1.6], // 0 Vega
      [0.0, 0.8, 0.6], // 1 Zeta Lyrae
      [-0.7, 0.5, 0.6], // 2 Delta Lyrae
      [-0.4, -0.9, 0.9], // 3 Sulafat
      [0.3, -0.6, 0.8], // 4 Sheliak
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ],
  },
  {
    name: "Bootes (the Kite)",
    at: [318, 20],
    stars: [
      [0.0, -1.8, 1.6], // 0 Arcturus
      [0.6, -0.4, 1.0], // 1 Izar
      [0.9, 0.9, 0.8], // 2 Delta Bootis
      [0.1, 1.7, 0.8], // 3 Nekkar
      [-0.7, 1.0, 0.9], // 4 Seginus
      [-0.6, -0.3, 0.7], // 5 Rho Bootis
      [-0.9, -2.0, 0.8], // 6 Muphrid
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
      [0, 6],
    ],
  },
];

const WORLD_UP = new THREE.Vector3(0, 1, 0);

/** Every star of every figure placed on the sky, plus the line ends. */
function buildSky() {
  const starPositions = [];
  const starSizes = [];
  const linePoints = [];

  for (const figure of FIGURES) {
    const [round, up] = figure.at.map(THREE.MathUtils.degToRad);
    // Straight ahead of the starting camera is "0 degrees round".
    const outward = new THREE.Vector3(
      Math.sin(round) * Math.cos(up),
      Math.sin(up),
      -Math.cos(round) * Math.cos(up),
    );
    // The figure's own right and up, as seen from inside the sky.
    const right = outward.clone().cross(WORLD_UP).normalize();
    const top = right.clone().cross(outward).normalize();
    const centre = outward.clone().multiplyScalar(CONSTELLATION_DISTANCE);

    const placed = figure.stars.map(([x, y, brightness]) => {
      const point = centre
        .clone()
        .addScaledVector(right, x * CONSTELLATION_SIZE)
        .addScaledVector(top, y * CONSTELLATION_SIZE);
      starPositions.push(point.x, point.y, point.z);
      starSizes.push(brightness);
      return point;
    });

    for (const [a, b] of figure.lines) {
      // Stop each line a little short of its stars, as star charts do.
      const from = placed[a].clone().lerp(placed[b], 0.12);
      const to = placed[b].clone().lerp(placed[a], 0.12);
      linePoints.push(from, to);
    }
  }

  return { starPositions, starSizes, linePoints };
}

export default function Constellations() {
  const groupRef = useRef();
  const pixelRatio = useThree((state) => state.viewport.dpr);
  const still = useMemo(() => prefersReducedMotion(), []);
  const tex = useMemo(() => createStarTexture(), []);

  const { geometry, material, linePoints } = useMemo(() => {
    const sky = buildSky();

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(sky.starPositions, 3),
    );
    geo.setAttribute("aSize", new THREE.Float32BufferAttribute(sky.starSizes, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTexture: { value: tex },
        uColor: { value: new THREE.Color(CONSTELLATION_STAR_COLOR) },
        uSize: { value: CONSTELLATION_STAR_SIZE },
        uBrightness: { value: CONSTELLATION_STAR_BRIGHTNESS },
      },
      vertexShader: `
        attribute float aSize;
        uniform float uTime, uSize;
        void main() {
          // each star twinkles on its own beat
          float beat = dot(position, vec3(0.013, 0.021, 0.017));
          float twinkle = 1.0 + 0.2 * sin(uTime * 1.3 + beat);
          // a fixed size on screen, so they stay the brightest stars in view
          gl_PointSize = aSize * uSize * twinkle;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        uniform vec3 uColor;
        uniform float uBrightness;
        void main() {
          vec4 tex = texture2D(uTexture, gl_PointCoord);
          gl_FragColor = vec4(uColor * tex.rgb * uBrightness, tex.a);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    return { geometry: geo, material: mat, linePoints: sky.linePoints };
  }, [tex]);

  material.uniforms.uSize.value = CONSTELLATION_STAR_SIZE * pixelRatio;

  useFrame(({ clock }) => {
    if (still) return;
    material.uniforms.uTime.value = clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y =
        clock.elapsedTime * CONSTELLATION_DRIFT_SPEED;
    }
  });

  // No pointer handlers on purpose: clicks pass through to the planets.
  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} />
      <Line
        segments
        points={linePoints}
        color={CONSTELLATION_LINE_COLOR}
        lineWidth={CONSTELLATION_LINE_WIDTH}
        transparent
        opacity={CONSTELLATION_LINE_OPACITY}
        depthWrite={false}
        toneMapped={false}
        frustumCulled={false}
      />
    </group>
  );
}
