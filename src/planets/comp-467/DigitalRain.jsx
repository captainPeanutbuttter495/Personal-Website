// src/planets/comp-467/DigitalRain.jsx
// The shaft of falling code the page sits inside. Each strand is one tall
// strip, always turned to face the camera, and the shader divides it into
// glyphs; all the strands are drawn in a single call.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { RAIN_GLSL } from "./rainShader";
import {
  CODE_COLOR,
  CODE_VISION_BRIGHTNESS,
  CODE_VISION_EASE,
  CODE_VISION_RAIN_SPEED,
  FLOOR_Y,
  HEAD_COLOR,
  HEAD_GLOW,
  RAIN_BRIGHTNESS,
  RAIN_FAR_DIMNESS,
  RAIN_FAR_FADE,
  RAIN_GLYPH_SIZE,
  RAIN_HEIGHT,
  RAIN_INNER_RADIUS,
  RAIN_NEAR_FADE,
  RAIN_OUTER_RADIUS,
  RAIN_SPEED,
  RAIN_STRANDS,
  RAIN_STRANDS_LOW,
} from "./tuning";

function buildRain(sheet) {
  const bases = new Float32Array(RAIN_STRANDS * 3); // the foot of each strand
  const shapes = new Float32Array(RAIN_STRANDS * 2); // glyph size, glyphs tall
  const flows = new Float32Array(RAIN_STRANDS * 4); // id, speed, gap, tail

  const inner = RAIN_INNER_RADIUS * RAIN_INNER_RADIUS;
  const outer = RAIN_OUTER_RADIUS * RAIN_OUTER_RADIUS;

  for (let i = 0; i < RAIN_STRANDS; i++) {
    // Evenly spread over the ring. The order is random, so drawing only the
    // first so many still fills the ring.
    const radius = Math.sqrt(inner + Math.random() * (outer - inner));
    const angle = Math.random() * Math.PI * 2;
    bases[i * 3] = Math.cos(angle) * radius;
    bases[i * 3 + 1] = FLOOR_Y;
    bases[i * 3 + 2] = Math.sin(angle) * radius;

    const size = RAIN_GLYPH_SIZE * (0.7 + Math.random() * 0.9);
    const rows = Math.ceil(RAIN_HEIGHT / size);
    shapes[i * 2] = size;
    shapes[i * 2 + 1] = rows;

    const gap = rows * (0.45 + Math.random() * 0.6);
    flows[i * 4] = i;
    flows[i * 4 + 1] = RAIN_SPEED * (0.5 + Math.random());
    flows[i * 4 + 2] = gap;
    flows[i * 4 + 3] = gap * (0.3 + Math.random() * 0.45);
  }

  // One strip, repeated for every strand.
  const strip = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = strip.index;
  geometry.setAttribute("position", strip.getAttribute("position"));
  geometry.setAttribute("uv", strip.getAttribute("uv"));
  geometry.setAttribute("aBase", new THREE.InstancedBufferAttribute(bases, 3));
  geometry.setAttribute("aShape", new THREE.InstancedBufferAttribute(shapes, 2));
  geometry.setAttribute("aFlow", new THREE.InstancedBufferAttribute(flows, 4));
  geometry.instanceCount = RAIN_STRANDS;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uSheet: { value: sheet },
      uTime: { value: 0 },
      uBrightness: { value: RAIN_BRIGHTNESS },
      uColor: { value: new THREE.Color(CODE_COLOR) },
      uHeadColor: {
        value: new THREE.Color(HEAD_COLOR).multiplyScalar(HEAD_GLOW),
      },
      uNearFade: { value: new THREE.Vector2(...RAIN_NEAR_FADE) },
      uFarFade: { value: new THREE.Vector2(...RAIN_FAR_FADE) },
      uFarDimness: { value: RAIN_FAR_DIMNESS },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aBase;
      attribute vec2 aShape;
      attribute vec4 aFlow;
      uniform vec2 uNearFade, uFarFade;
      uniform float uFarDimness;
      varying vec2 vUv;
      varying vec4 vFlow;
      varying float vRows, vFade;

      void main() {
        vUv = uv;
        vFlow = aFlow;
        vRows = aShape.y;

        // Stand the strip on its foot and turn it, about its own upright,
        // to face the camera.
        vec2 toCamera = cameraPosition.xz - aBase.xz;
        float away = length(toCamera);
        toCamera /= max(away, 0.0001);
        vec3 side = vec3(toCamera.y, 0.0, -toCamera.x);
        vec3 place = aBase
          + side * position.x * aShape.x
          + vec3(0.0, (position.y + 0.5) * aShape.x * aShape.y, 0.0);

        vFade = smoothstep(uNearFade.x, uNearFade.y, away)
          * mix(1.0, uFarDimness, smoothstep(uFarFade.x, uFarFade.y, away));

        gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSheet;
      uniform float uTime, uBrightness;
      uniform vec3 uColor, uHeadColor;
      varying vec2 vUv;
      varying vec4 vFlow;
      varying float vRows, vFade;

      ${RAIN_GLSL}

      void main() {
        // Cells are counted from the top, the way the code falls.
        float down = (1.0 - vUv.y) * vRows;
        vec3 cell = codeCell(
          uSheet, vFlow.x, floor(down), vec2(vUv.x, 1.0 - fract(down)),
          uTime, vFlow.y, vFlow.z, vFlow.w
        );

        vec3 colour = mix(uColor, uHeadColor, cell.z);
        gl_FragColor = vec4(colour * cell.x * cell.y * vFade * uBrightness, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  return { geometry, material, strip };
}

/**
 * @param {THREE.Texture} props.sheet - the glyph sheet
 * @param {boolean} props.codeVision - the red pill is in effect
 * @param {boolean} props.low - draw fewer strands
 * @param {boolean} props.still - hold the rain still (reduced motion)
 */
export default function DigitalRain({ sheet, codeVision, low, still }) {
  const { geometry, material, strip } = useMemo(() => buildRain(sheet), [sheet]);
  // 0 as the page opens, 1 once the red pill has fully taken hold.
  const boost = useRef(0);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      strip.dispose();
    },
    [geometry, material, strip],
  );

  useEffect(() => {
    geometry.instanceCount = low
      ? Math.min(RAIN_STRANDS, RAIN_STRANDS_LOW)
      : RAIN_STRANDS;
  }, [geometry, low]);

  useFrame((_, delta) => {
    const target = codeVision ? 1 : 0;
    boost.current = still
      ? target
      : THREE.MathUtils.damp(boost.current, target, CODE_VISION_EASE, delta);

    const { uniforms } = material;
    uniforms.uBrightness.value =
      RAIN_BRIGHTNESS *
      THREE.MathUtils.lerp(1, CODE_VISION_BRIGHTNESS, boost.current);
    // The rain keeps its own time, so speeding it up does not make it jump.
    if (!still) {
      uniforms.uTime.value +=
        delta * THREE.MathUtils.lerp(1, CODE_VISION_RAIN_SPEED, boost.current);
    }
  });

  // Drawn before the page's other see-through things.
  return (
    <mesh
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={-1}
    />
  );
}
