// src/planets/comp-467/CodeFloor.jsx
// The ground under the block: a grid of glyphs with code streaming outward
// from the centre in four directions, fading toward the edge.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { RAIN_GLSL } from "./rainShader";
import {
  CODE_COLOR,
  CODE_VISION_BRIGHTNESS,
  CODE_VISION_EASE,
  CODE_VISION_RAIN_SPEED,
  FLOOR_BRIGHTNESS,
  FLOOR_GLOW,
  FLOOR_GLOW_RADIUS,
  FLOOR_GLYPH_SIZE,
  FLOOR_RADIUS,
  FLOOR_SPEED,
  FLOOR_Y,
  HEAD_COLOR,
  HEAD_GLOW,
} from "./tuning";

// Lays the disc flat.
const FLAT = [-Math.PI / 2, 0, 0];

function buildFloor(sheet) {
  const geometry = new THREE.CircleGeometry(FLOOR_RADIUS, 64);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uSheet: { value: sheet },
      uTime: { value: 0 },
      uBrightness: { value: FLOOR_BRIGHTNESS },
      uColor: { value: new THREE.Color(CODE_COLOR) },
      uHeadColor: {
        value: new THREE.Color(HEAD_COLOR).multiplyScalar(HEAD_GLOW),
      },
      uGlyphSize: { value: FLOOR_GLYPH_SIZE },
      uSpeed: { value: FLOOR_SPEED },
      uRadius: { value: FLOOR_RADIUS },
      uGlow: { value: FLOOR_GLOW },
      uGlowRadius: { value: FLOOR_GLOW_RADIUS },
    },
    vertexShader: /* glsl */ `
      varying vec2 vPlace;

      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vPlace = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSheet;
      uniform float uTime, uBrightness, uGlyphSize, uSpeed, uRadius;
      uniform float uGlow, uGlowRadius;
      uniform vec3 uColor, uHeadColor;
      varying vec2 vPlace;

      ${RAIN_GLSL}

      void main() {
        vec2 grid = vPlace / uGlyphSize;
        vec2 id = floor(grid);
        vec2 uv = fract(grid);
        vec2 middle = id + 0.5;

        // The code runs away from the centre along whichever way the cell
        // lies farther out, so the floor splits into four wedges.
        bool alongX = abs(middle.x) > abs(middle.y);
        float lane = alongX ? id.y : id.x;
        // Cells are counted outward, so the drops run outward too.
        float along = floor(alongX ? abs(middle.x) : abs(middle.y));
        float wedge = alongX
          ? (middle.x > 0.0 ? 1.0 : 2.0)
          : (middle.y > 0.0 ? 3.0 : 4.0);
        float strand = lane + wedge * 300.0;
        float gap = 26.0 + hash(vec2(strand, 7.0)) * 30.0;

        // Glyphs stand the right way up for a visitor looking in from +z.
        vec3 cell = codeCell(
          uSheet, strand, along, vec2(uv.x, 1.0 - uv.y),
          uTime, uSpeed * (0.6 + hash(vec2(strand, 3.0)) * 0.8), gap, gap * 0.45
        );

        float reach = length(vPlace);
        float fade = 1.0 - smoothstep(uRadius * 0.3, uRadius, reach);
        vec3 colour = mix(uColor, uHeadColor, cell.z) * cell.x * cell.y;

        // A faint grid of unlit glyphs, and a pool of light under the block.
        colour += uColor * cell.x * 0.05;
        float pool = exp(-reach * reach / (2.0 * uGlowRadius * uGlowRadius));
        colour += uColor * uGlow * pool * (0.35 + 0.65 * cell.x);

        gl_FragColor = vec4(colour * fade * uBrightness, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/**
 * @param {THREE.Texture} props.sheet - the glyph sheet
 * @param {boolean} props.codeVision - the red pill is in effect
 * @param {boolean} props.still - hold the code still (reduced motion)
 */
export default function CodeFloor({ sheet, codeVision, still }) {
  const { geometry, material } = useMemo(() => buildFloor(sheet), [sheet]);
  const boost = useRef(0);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, delta) => {
    const target = codeVision ? 1 : 0;
    boost.current = still
      ? target
      : THREE.MathUtils.damp(boost.current, target, CODE_VISION_EASE, delta);

    const { uniforms } = material;
    uniforms.uBrightness.value =
      FLOOR_BRIGHTNESS *
      THREE.MathUtils.lerp(1, CODE_VISION_BRIGHTNESS, boost.current);
    if (!still) {
      uniforms.uTime.value +=
        delta * THREE.MathUtils.lerp(1, CODE_VISION_RAIN_SPEED, boost.current);
    }
  });

  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[0, FLOOR_Y, 0]}
      rotation={FLAT}
      renderOrder={-2}
    />
  );
}
