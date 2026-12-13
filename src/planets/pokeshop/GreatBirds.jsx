// src/planets/pokeshop/GreatBirds.jsx
// The three great birds, each circling high over the meadow on its own
// round, gliding with a few slow wing beats, and leaving a faint trail of
// light in its own colour. For a while after the bell they fly faster.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createSheet } from "../../shared/pixelArt";
import { GREAT_BIRDS } from "./roster";
import {
  SPRITE_GEOMETRY,
  createSpriteMaterial,
  facing,
  noRaycast,
} from "./spriteMaterial";
import {
  FRAME_RATE,
  GREAT_BIRD_HURRY,
  GREAT_BIRD_PIXEL,
  GREAT_BIRD_TRAIL,
  GREAT_BIRD_TRAIL_BRIGHTNESS,
  GREAT_BIRD_TRAIL_GAP,
} from "./tuning";

const FRAME = { UP: 0, DOWN: 1 };
const HURRY_TIME = 6; // seconds the bell's hurry lasts

/** Where a bird is at `angle` round its circle. */
function place(kind, angle, into) {
  const [cx, cy, cz] = kind.centre;
  return into.set(
    cx + Math.cos(angle) * kind.radius,
    cy + Math.sin(angle * 2) * kind.rise,
    cz + Math.sin(angle) * kind.radius * 0.6,
  );
}

function buildBirds() {
  const birds = GREAT_BIRDS.map((kind) => {
    const sheet = createSheet(kind.sprite);
    return {
      kind,
      sheet,
      material: createSpriteMaterial(sheet),
      width: sheet.width * GREAT_BIRD_PIXEL,
      height: sheet.height * GREAT_BIRD_PIXEL,
      angle: Math.random() * Math.PI * 2,
      flip: 1,
    };
  });

  // The trails: one set of square dots for all three.
  const count = birds.length * GREAT_BIRD_TRAIL;
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const color = new THREE.Color();

  birds.forEach((bird, b) => {
    for (let n = 0; n < GREAT_BIRD_TRAIL; n++) {
      const fade = 1 - n / GREAT_BIRD_TRAIL;
      color.set(bird.kind.sprite.trail).multiplyScalar(GREAT_BIRD_TRAIL_BRIGHTNESS * fade * fade);
      color.toArray(colors, (b * GREAT_BIRD_TRAIL + n) * 3);
      sizes[b * GREAT_BIRD_TRAIL + n] = 2 + 3 * fade;
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

  const trailMaterial = new THREE.ShaderMaterial({
    uniforms: { uPixelRatio: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      uniform float uPixelRatio;
      varying vec3 vColor;

      void main() {
        vColor = aColor;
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

  return { birds, geometry, trailMaterial };
}

// Scratch value.
const spot = new THREE.Vector3();

/**
 * @param {Object} props.meadow - see meadowState.js
 * @param {boolean} props.still - nothing moves (reduced motion)
 */
export default function GreatBirds({ meadow, still = false }) {
  const camera = useThree((state) => state.camera);
  const { birds, geometry, trailMaterial } = useMemo(() => buildBirds(), []);
  const bodies = useRef([]);

  useEffect(
    () => () => {
      for (const bird of birds) {
        bird.material.dispose();
        bird.sheet.texture.dispose();
      }
      geometry.dispose();
      trailMaterial.dispose();
    },
    [birds, geometry, trailMaterial],
  );

  useFrame(({ gl }, delta) => {
    const dt = still ? 0 : Math.min(delta, 0.1);
    const { time } = meadow;
    const sinceBell = time - meadow.ring.at;
    const hurry = 1 + GREAT_BIRD_HURRY * Math.max(0, 1 - sinceBell / HURRY_TIME);
    const positions = geometry.attributes.position;

    birds.forEach((bird, b) => {
      const { kind } = bird;
      const turn = (Math.PI * 2) / kind.period; // radians a second, signed
      bird.angle += turn * hurry * dt;

      place(kind, bird.angle, spot);
      const body = bodies.current[b];
      if (body) body.position.copy(spot);

      // The way it is heading: the slope of its circle.
      const dx = -Math.sin(bird.angle) * Math.sign(turn);
      const dz = Math.cos(bird.angle) * 0.6 * Math.sign(turn);
      bird.flip = facing(camera, dx, dz, bird.flip);

      // A few beats, then a long glide with its wings up.
      const beat = (time * 0.35 + b * 0.37) % 1;
      const flapping = beat < 0.3 || hurry > 1.3;
      const frame =
        flapping && Math.floor(time * FRAME_RATE * 0.7) % 2 ? FRAME.DOWN : FRAME.UP;
      bird.material.uniforms.uFrame.value = frame;
      bird.material.uniforms.uFlip.value = bird.flip;

      // Its trail: where it was a moment ago, and a moment before that.
      for (let n = 0; n < GREAT_BIRD_TRAIL; n++) {
        const behind = bird.angle - Math.sign(turn) * (n + 2) * GREAT_BIRD_TRAIL_GAP;
        place(kind, behind, spot);
        positions.setXYZ(b * GREAT_BIRD_TRAIL + n, spot.x, spot.y + bird.height * 0.5, spot.z);
      }
    });

    positions.needsUpdate = true;
    trailMaterial.uniforms.uPixelRatio.value = gl.getPixelRatio();
  });

  return (
    <>
      {birds.map((bird, b) => (
        <mesh
          key={bird.kind.name}
          ref={(mesh) => {
            bodies.current[b] = mesh;
          }}
          geometry={SPRITE_GEOMETRY}
          material={bird.material}
          scale={[bird.width, bird.height, 1]}
          frustumCulled={false}
          raycast={noRaycast}
        />
      ))}
      <points geometry={geometry} material={trailMaterial} frustumCulled={false} />
    </>
  );
}
