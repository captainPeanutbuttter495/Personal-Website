// src/planets/pokeshop/Pond.jsx
// The pond: flat water in three shades of blue that slide slowly across it
// in bands, with glints of moonlight that come and go, all drawn to the same
// pixel size as the ground.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { shared } from "./spriteMaterial";
import {
  PIXEL,
  POND_RADIUS,
  POND_SPOT,
  WATER_COLORS,
  WATER_GLINT_COLOR,
  WATER_SPEED,
} from "./tuning";

const SIZE = (POND_RADIUS + 1) * 2;
const LEVEL = -0.4; // the pond's bed lies at -1 and its shore at 0

function buildMaterial() {
  return new THREE.ShaderMaterial({
    defines: { PIXELS_PER_UNIT: (1 / PIXEL).toFixed(4) },
    uniforms: {
      uTime: shared.uTime,
      uTint: shared.uTint,
      uSpeed: { value: WATER_SPEED },
      uDark: { value: new THREE.Color(WATER_COLORS[0]) },
      uMid: { value: new THREE.Color(WATER_COLORS[1]) },
      uLight: { value: new THREE.Color(WATER_COLORS[2]) },
      uGlint: { value: new THREE.Color(WATER_GLINT_COLOR) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vWorld;

      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uSpeed;
      uniform vec3 uTint, uDark, uMid, uLight, uGlint;
      varying vec2 vWorld;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec2 pixel = floor(vWorld * PIXELS_PER_UNIT);

        // Bands of lighter water sliding across.
        float t = uTime * uSpeed;
        float wave = sin(pixel.x * 0.16 + pixel.y * 0.42 + t * 2.0)
                   + 0.6 * sin(pixel.x * 0.31 - pixel.y * 0.19 - t * 1.4);
        vec3 color = wave > 0.9 ? uLight : wave > -0.2 ? uMid : uDark;
        color *= uTint;

        // Glints: a few pixels lit for a moment, then others.
        float beat = floor(uTime * 3.0);
        float glint = step(0.985, hash(pixel + beat * 17.0)) * step(0.4, wave);
        color = mix(color, uGlint * 1.6, glint);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}

export default function Pond() {
  const material = useMemo(() => buildMaterial(), []);
  useEffect(() => () => material.dispose(), [material]);

  // Sprites and clicks pass over it: the ground beneath takes neither here.
  return (
    <mesh
      material={material}
      position={[POND_SPOT[0], LEVEL, POND_SPOT[1]]}
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={(e) => e.stopPropagation()}
    >
      <planeGeometry args={[SIZE, SIZE]} />
    </mesh>
  );
}
