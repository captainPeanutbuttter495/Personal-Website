// src/galaxy/CodePlanetBody.jsx
// A planet drawn as a ball of code instead of a ball of particles: glyphs
// laid out over its surface, with drops of light running down them the way
// the rain falls in the Matrix. From far off the glyphs are too small to read
// and show as dots; they resolve as the camera closes in. Used for the planet
// whose page is the Matrix (COMP 467).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { GLYPH_GLSL, createGlyphAtlas } from "../shared/glyphAtlas";
import { prefersReducedMotion } from "../shared/warp";
import {
  CODE_PLANET_BASE_GLOW,
  CODE_PLANET_COLUMNS,
  CODE_PLANET_DROP_GAP,
  CODE_PLANET_FALL_SPEED,
  CODE_PLANET_GLYPH_SIZE,
  CODE_PLANET_HEAD_COLOR,
  CODE_PLANET_ROWS,
  CODE_PLANET_TAIL,
  CODE_PLANET_TURN_SPEED,
  PARTICLE_BRIGHTNESS,
} from "./tuning";

function buildBall(sheet, color, radius) {
  const positions = [];
  const cells = []; // which column of drops a glyph belongs to, and its row
  const sizes = [];
  const phases = [];

  for (let row = 0; row < CODE_PLANET_ROWS; row++) {
    // From the top of the ball to the bottom.
    const tilt = ((row + 0.5) / CODE_PLANET_ROWS) * Math.PI;
    const ring = Math.sin(tilt);
    // Fewer glyphs on the small rings near the poles, so they are evenly
    // spaced all over.
    const count = Math.max(1, Math.round(CODE_PLANET_COLUMNS * ring));

    for (let i = 0; i < count; i++) {
      const around = (i + 0.5) / count;
      const angle = around * Math.PI * 2;
      positions.push(
        Math.cos(angle) * ring * radius,
        Math.cos(tilt) * radius,
        Math.sin(angle) * ring * radius,
      );
      // Glyphs under one another share a column, so a drop runs straight
      // down the ball.
      cells.push(Math.floor(around * CODE_PLANET_COLUMNS), row);
      sizes.push(CODE_PLANET_GLYPH_SIZE * (0.85 + Math.random() * 0.3));
      phases.push(Math.random());
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aCell", new THREE.Float32BufferAttribute(cells, 2));
  geometry.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.Float32BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSheet: { value: sheet },
      uSpeed: { value: CODE_PLANET_FALL_SPEED },
      uGap: { value: CODE_PLANET_DROP_GAP },
      uTail: { value: CODE_PLANET_TAIL },
      uBase: { value: CODE_PLANET_BASE_GLOW },
      uColor: {
        value: new THREE.Color(color).multiplyScalar(PARTICLE_BRIGHTNESS),
      },
      uHeadColor: {
        value: new THREE.Color(CODE_PLANET_HEAD_COLOR).multiplyScalar(
          PARTICLE_BRIGHTNESS,
        ),
      },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aCell;
      attribute float aSize, aPhase;
      uniform float uTime, uSpeed, uGap, uTail, uBase;
      varying float vGlow, vHead, vSeed, vPixels;

      float rand(float n) {
        return fract(sin(n * 12.9898) * 43758.5453);
      }

      void main() {
        // The head of a drop moves a whole glyph at a time.
        float speed = uSpeed * (0.6 + 0.8 * rand(aCell.x));
        float head = floor(uTime * speed + rand(aCell.x + 31.0) * uGap);
        float behind = mod(head - aCell.y, uGap);
        // The max matters: on the last glyph of a tail the division can come
        // out a hair over 1, and a power of a negative number is not a
        // number, which the bloom would spread over the whole picture.
        float lit = pow(max(1.0 - behind / uTail, 0.0), 1.7);
        vGlow = uBase + (1.0 - uBase) * lit;
        vHead = behind < 1.0 ? 1.0 : 0.0;

        // Which glyph it is. Most stay as they are; a few keep changing.
        float changes = floor(uTime * (0.3 + 5.0 * pow(aPhase, 5.0)) + aPhase * 10.0);
        vSeed = aCell.x * 7.31 + aCell.y * 3.17 + changes * 1.13;

        // The far side of the ball is dimmer, so the near side reads.
        float facing = normalize(normalMatrix * position).z;
        vGlow *= mix(0.3, 1.0, smoothstep(-0.2, 0.3, facing));

        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        // A body drawn large and far off (in the About Me page's sky)
        // keeps its look: its points grow with it.
        float grown = length(modelMatrix[0].xyz);
        vPixels = aSize * (220.0 * grown / -mv.z);
        gl_PointSize = vPixels;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSheet;
      uniform vec3 uColor, uHeadColor;
      varying float vGlow, vHead, vSeed, vPixels;

      ${GLYPH_GLSL}

      void main() {
        // A point's own coordinates run downward.
        vec2 uv = vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y);
        float ink = glyph(uSheet, vSeed, uv);
        // Too small to read, a glyph would all but vanish, so from far off a
        // soft dot is drawn instead.
        float speck = 1.0 - smoothstep(0.1, 0.5, length(uv - 0.5));
        float cover = mix(speck, ink, smoothstep(5.0, 11.0, vPixels));

        gl_FragColor = vec4(mix(uColor, uHeadColor, vHead) * vGlow, cover);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/**
 * @param {string} props.color - the planet's colour
 * @param {number} props.radius - the ball's radius
 * @param {Object} props.handlers - pointer handlers for the whole body
 */
export default function CodePlanetBody({ color, radius, handlers }) {
  const ref = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);
  const sheet = useMemo(() => createGlyphAtlas(), []);
  const { geometry, material } = useMemo(
    () => buildBall(sheet, color, radius),
    [sheet, color, radius],
  );

  useEffect(() => () => sheet.dispose(), [sheet]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ clock }) => {
    if (still) return;
    material.uniforms.uTime.value = clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * CODE_PLANET_TURN_SPEED;
    }
  });

  return (
    <>
      <points
        ref={ref}
        geometry={geometry}
        material={material}
        frustumCulled={false}
      />

      {/* The glyphs are too fine to click, so this unseen ball takes the
          pointer for them. */}
      <mesh visible={false} {...handlers}>
        <sphereGeometry args={[radius, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
}
