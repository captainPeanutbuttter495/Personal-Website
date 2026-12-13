// src/galaxy/PixelPlanetBody.jsx
// A planet drawn as a ball of square pixels instead of a ball of round
// particles: the map of a 16-bit game wrapped round a globe, with seas,
// shores, grassland, forest, rock and snowy poles, shaded in hard steps
// toward its edge, and a few tiny pixel birds circling it. Used for the
// planet whose page is the 16-bit meadow (PokeShop).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createSheet } from "../shared/pixelArt";
import { seededRandom } from "../shared/seededRandom";
import { prefersReducedMotion } from "../shared/warp";
import {
  PARTICLE_BRIGHTNESS,
  PIXEL_PLANET_BIRDS,
  PIXEL_PLANET_BIRD_ORBIT,
  PIXEL_PLANET_BIRD_SIZE,
  PIXEL_PLANET_BIRD_SPEED,
  PIXEL_PLANET_COLORS,
  PIXEL_PLANET_ROWS,
  PIXEL_PLANET_SEA,
  PIXEL_PLANET_SEED,
  PIXEL_PLANET_TURN_SPEED,
} from "./tuning";

// The bird that circles it, wings up and wings down.
const BIRD = {
  frames: [
    [
      "........",
      "#......#",
      "##....##",
      ".##..##.",
      "..####..",
      "...##...",
      "........",
      "........",
    ],
    [
      "........",
      "........",
      "...##...",
      "..####..",
      ".##..##.",
      "##....##",
      "#......#",
      "........",
    ],
  ],
  palette: { "#": "#FFFFFF" },
};

/** What the land is like at a place on the ball: its colour. */
function createMap() {
  const random = seededRandom(PIXEL_PLANET_SEED);
  // A few waves crossing the ball in different directions make the land.
  const waves = Array.from({ length: 6 }, (_, i) => ({
    direction: new THREE.Vector3(
      random() * 2 - 1,
      random() * 2 - 1,
      random() * 2 - 1,
    ).normalize(),
    count: 1.6 + i * 0.9,
    size: 0.72 ** i,
    shift: random() * Math.PI * 2,
  }));
  const total = waves.reduce((sum, wave) => sum + wave.size, 0);
  const colors = Object.fromEntries(
    Object.entries(PIXEL_PLANET_COLORS).map(([name, hex]) => [
      name,
      new THREE.Color(hex),
    ]),
  );
  // Where the sea stops: land is whatever stands higher than this.
  const shore = PIXEL_PLANET_SEA * 2 - 1;

  return (place, latitude) => {
    if (Math.abs(latitude) > 1.2) return colors.snow;

    let height = 0;
    for (const wave of waves) {
      height +=
        wave.size * Math.sin(place.dot(wave.direction) * wave.count * Math.PI + wave.shift);
    }
    height = (height / total) * 2.2; // most of it lies between -1 and 1

    const above = height - shore;
    if (above < -0.25) return colors.deep;
    if (above < 0) return colors.shallow;
    if (above < 0.07) return colors.sand;
    if (above < 0.4) return colors.grass;
    if (above < 0.75) return colors.forest;
    return colors.rock;
  };
}

function buildBall(radius) {
  const colorAt = createMap();
  const positions = [];
  const colors = [];
  const place = new THREE.Vector3();

  // Rows from pole to pole, each with as many pixels as fit round it, so
  // every pixel covers about the same patch of the ball.
  for (let row = 0; row < PIXEL_PLANET_ROWS; row++) {
    const latitude = ((row + 0.5) / PIXEL_PLANET_ROWS - 0.5) * Math.PI;
    const ring = Math.cos(latitude);
    const columns = Math.max(1, Math.round(PIXEL_PLANET_ROWS * 2 * ring));

    for (let column = 0; column < columns; column++) {
      const around = ((column + 0.5) / columns) * Math.PI * 2;
      place.set(Math.cos(around) * ring, Math.sin(latitude), Math.sin(around) * ring);
      const color = colorAt(place, latitude);
      positions.push(place.x * radius, place.y * radius, place.z * radius);
      colors.push(color.r, color.g, color.b);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uFocal: { value: 900 },
      // One pixel is as wide as the gap between two rows, and a touch more
      // so no black shows between them.
      uSize: { value: ((Math.PI * radius) / PIXEL_PLANET_ROWS) * 1.12 },
      uBright: { value: PARTICLE_BRIGHTNESS },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      uniform float uFocal, uSize, uBright;
      varying vec3 vColor;

      void main() {
        // Darker toward the edge of the ball, in three hard steps.
        float facing = normalize(normalMatrix * normalize(position)).z;
        float shade = facing > 0.55 ? 1.0 : facing > 0.25 ? 0.8 : 0.58;
        vColor = aColor * shade * uBright;

        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        // A body drawn large and far off (in the About Me page's sky)
        // keeps its look: its pixels grow with it.
        float grown = length(modelMatrix[0].xyz);
        gl_PointSize = max(uSize * grown * uFocal / -mv.z, 1.5);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;

      void main() {
        gl_FragColor = vec4(vColor, 1.0);
      }
    `,
  });

  return { geometry, material };
}

function buildBirds(sheet, color, radius) {
  const positions = new Float32Array(PIXEL_PLANET_BIRDS * 3);
  const phases = new Float32Array(PIXEL_PLANET_BIRDS);

  for (let i = 0; i < PIXEL_PLANET_BIRDS; i++) {
    // Strung out round the planet, not evenly, and not all at one height.
    const around = ((i + Math.random() * 0.6) / PIXEL_PLANET_BIRDS) * Math.PI * 2;
    const out = radius * PIXEL_PLANET_BIRD_ORBIT * (0.94 + Math.random() * 0.12);
    positions[i * 3] = Math.cos(around) * out;
    positions[i * 3 + 1] = (Math.random() - 0.5) * radius * 0.5;
    positions[i * 3 + 2] = Math.sin(around) * out;
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFocal: { value: 900 },
      uSize: { value: PIXEL_PLANET_BIRD_SIZE },
      uMap: { value: sheet.texture },
      uColor: { value: new THREE.Color(color).multiplyScalar(PARTICLE_BRIGHTNESS * 1.4) },
    },
    vertexShader: /* glsl */ `
      attribute float aPhase;
      uniform float uTime, uFocal, uSize;
      varying float vFrame;

      void main() {
        // Wings up, wings down, a few times a second.
        vFrame = mod(floor(uTime * 5.0 + aPhase * 2.0), 2.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float grown = length(modelMatrix[0].xyz);
        gl_PointSize = max(uSize * grown * uFocal / -mv.z, 2.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uColor;
      varying float vFrame;

      void main() {
        // The two frames lie side by side in the texture.
        vec2 uv = vec2((vFrame + gl_PointCoord.x) / 2.0, 1.0 - gl_PointCoord.y);
        if (texture2D(uMap, uv).a < 0.5) discard;
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
  });

  return { geometry, material };
}

/**
 * @param {string} props.color - the planet's colour, used for its birds
 * @param {number} props.radius - the ball's radius
 * @param {Object} props.handlers - pointer handlers for the whole body
 */
export default function PixelPlanetBody({ color, radius, handlers }) {
  const ballRef = useRef();
  const birdsRef = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);
  const sheet = useMemo(() => createSheet(BIRD), []);
  const ball = useMemo(() => buildBall(radius), [radius]);
  const birds = useMemo(
    () => buildBirds(sheet, color, radius),
    [sheet, color, radius],
  );

  useEffect(() => () => sheet.texture.dispose(), [sheet]);
  useEffect(
    () => () => {
      ball.geometry.dispose();
      ball.material.dispose();
    },
    [ball],
  );
  useEffect(
    () => () => {
      birds.geometry.dispose();
      birds.material.dispose();
    },
    [birds],
  );

  useFrame(({ clock, camera, gl }) => {
    // How many of the screen's pixels one world unit covers, one unit from
    // the camera: what turns a pixel's size in the world into its size on
    // screen.
    const focal =
      gl.domElement.height /
      (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    ball.material.uniforms.uFocal.value = focal;
    birds.material.uniforms.uFocal.value = focal;

    if (still) return;
    const time = clock.elapsedTime;
    birds.material.uniforms.uTime.value = time;
    if (ballRef.current) ballRef.current.rotation.y = time * PIXEL_PLANET_TURN_SPEED;
    if (birdsRef.current) birdsRef.current.rotation.y = -time * PIXEL_PLANET_BIRD_SPEED;
  });

  return (
    <>
      {/* Leaning a little, as a planet's axis does. */}
      <group rotation={[0.25, 0, 0.2]}>
        <points
          ref={ballRef}
          geometry={ball.geometry}
          material={ball.material}
          frustumCulled={false}
        />
      </group>
      <group rotation={[0.5, 0, -0.25]}>
        <points
          ref={birdsRef}
          geometry={birds.geometry}
          material={birds.material}
          frustumCulled={false}
        />
      </group>

      {/* The pixels are points, which take no clicks, so this unseen ball
          takes the pointer for them. */}
      <mesh visible={false} {...handlers}>
        <sphereGeometry args={[radius, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
}
