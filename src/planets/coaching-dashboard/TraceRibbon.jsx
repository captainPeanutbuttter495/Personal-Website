// src/planets/coaching-dashboard/TraceRibbon.jsx
// The band round the court that draws the vital in view, the way a bedside
// monitor draws it: a bright head travels round, leaving the trace behind
// it and wiping the old one out just ahead. The trace is kept as a row of
// numbers in a small texture, written at the head each frame, so what was
// drawn stays as it was drawn until the head comes round again.
//
// The heart's trace is a drawing of a beat at the simulated heart rate. The
// system records heart rate, not an ECG.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  COLORS,
  NIGHT_LAPS,
  RIBBON_BAND_OPACITY,
  RIBBON_BASE,
  RIBBON_GAP,
  RIBBON_GLOW,
  RIBBON_HALF,
  RIBBON_HEIGHT,
  RIBBON_LAP_TIME,
  RIBBON_LINE,
  RIBBON_SAMPLES,
} from "./tuning";
import { TINTS, VITALS } from "./vitals";

const N = RIBBON_SAMPLES;
const [HALF_LENGTH, HALF_WIDTH] = RIBBON_HALF;
const LAP_LENGTH = 4 * (HALF_LENGTH + HALF_WIDTH); // metres round
const GAP = Math.max(2, Math.round(RIBBON_GAP * N)); // samples wiped ahead of the head
const NIGHT_RATE = 1 / (RIBBON_LAP_TIME * NIGHT_LAPS); // of the sample night, a second
const FINER = 4; // looks taken at the wave for each sample, so a sharp peak is not missed

/** Four upright strips, one for each side, joined end to end round the court. */
function buildBand() {
  const corners = [
    [-HALF_LENGTH, HALF_WIDTH],
    [HALF_LENGTH, HALF_WIDTH],
    [HALF_LENGTH, -HALF_WIDTH],
    [-HALF_LENGTH, -HALF_WIDTH],
  ];
  const positions = [];
  const uvs = [];
  const index = [];
  let gone = 0;

  corners.forEach(([x, z], i) => {
    const [nextX, nextZ] = corners[(i + 1) % corners.length];
    const length = Math.hypot(nextX - x, nextZ - z);
    const base = i * 4;
    positions.push(
      x, RIBBON_BASE, z,
      x, RIBBON_BASE + RIBBON_HEIGHT, z,
      nextX, RIBBON_BASE, nextZ,
      nextX, RIBBON_BASE + RIBBON_HEIGHT, nextZ,
    );
    uvs.push(
      gone / LAP_LENGTH, 0,
      gone / LAP_LENGTH, 1,
      (gone + length) / LAP_LENGTH, 0,
      (gone + length) / LAP_LENGTH, 1,
    );
    index.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    gone += length;
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return geometry;
}

function buildTrace() {
  // For each sample: its height (-1 to 1), its colour's number, nothing,
  // and 1 if it is drawn or 0 if it has been wiped.
  const data = new Float32Array(N * 4);
  const texture = new THREE.DataTexture(data, N, 1, THREE.RGBAFormat, THREE.FloatType);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTrace: { value: texture },
      uTints: { value: TINTS.map((hex) => new THREE.Color(hex)) },
      uBandColor: { value: new THREE.Color(COLORS.teal) },
      uHead: { value: 0 }, // where the head is, as a share of the lap
      uSweep: { value: 1 }, // which way it is going
      uSamples: { value: N },
      // How wide one sample is, measured in band heights.
      uSampleWidth: { value: LAP_LENGTH / N / RIBBON_HEIGHT },
      uLine: { value: RIBBON_LINE },
      uBand: { value: RIBBON_BAND_OPACITY },
      uGlow: { value: RIBBON_GLOW },
      uLength: { value: LAP_LENGTH },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTrace;
      uniform vec3 uTints[${TINTS.length}];
      uniform vec3 uBandColor;
      uniform float uHead, uSweep, uSamples, uSampleWidth, uLine, uBand, uGlow, uLength;
      varying vec2 vUv;

      void main() {
        // The two samples this spot lies between.
        float x = vUv.x * uSamples - 0.5;
        float first = floor(x);
        float between = x - first;
        vec4 a = texelFetch(uTrace, ivec2(int(mod(first + uSamples, uSamples)), 0), 0);
        vec4 b = texelFetch(uTrace, ivec2(int(mod(first + 1.0 + uSamples, uSamples)), 0), 0);

        // How far the spot is from the stroke that joins them. Measured so,
        // a sudden step is drawn as an upright stroke, not a gap.
        float y = vUv.y;
        float fromY = 0.5 + a.r * 0.4;
        float toY = 0.5 + b.r * 0.4;
        vec2 p = vec2(between * uSampleWidth, y - fromY);
        vec2 stroke = vec2(uSampleWidth, toY - fromY);
        float along = clamp(dot(p, stroke) / dot(stroke, stroke), 0.0, 1.0);
        float d = length(p - stroke * along);

        float soft = fwidth(y) * 1.2 + 0.006;
        float core = 1.0 - smoothstep(uLine * 0.5, uLine * 0.5 + soft, d);
        float halo = exp(-d / (uLine * 2.5)) * 0.3;
        float drawn = min(a.a, b.a);

        // Brightest at the head, and a little dimmer the longer ago it was drawn.
        float behind = fract((uHead - vUv.x) * uSweep);
        float fresh = 0.55 + 0.45 * exp(-behind * 6.0) + 1.3 * exp(-behind * 120.0);

        vec3 color = uTints[int(a.g + 0.5)] * (core + halo) * drawn * fresh * uGlow;

        // The band itself: a faint wash, a rail along each edge and a tick
        // every metre along the bottom.
        float metres = vUv.x * uLength;
        float tick = (1.0 - smoothstep(0.0, max(fwidth(metres) * 1.5, 0.00001), abs(fract(metres - 0.5) - 0.5)))
          * step(y, 0.13);
        float rails = step(y, 0.02) + step(0.98, y);
        color += uBandColor * (uBand + tick * 0.1 + rails * 0.22);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  return { data, texture, material };
}

const wrap = (k) => ((k % N) + N) % N;

/** @param {Object} props.lab - the scene's state */
export default function TraceRibbon({ lab }) {
  const geometry = useMemo(() => buildBand(), []);
  const trace = useMemo(() => buildTrace(), []);
  // Where the head is, in samples; the height last written; the vital the
  // whole lap was last filled with.
  const head = useRef({ at: 0, last: 0, filled: -1 });

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(
    () => () => {
      trace.texture.dispose();
      trace.material.dispose();
    },
    [trace],
  );

  useFrame((_, delta) => {
    const { data, texture, material } = trace;
    const vital = VITALS[lab.vital];
    const state = head.current;

    /** The wave as it was `ago` seconds back, into sample k. */
    function write(k, ago, span) {
      // Several looks across the sample's span; the one farthest from the
      // last height is kept, so a peak between two looks is still drawn.
      let kept = 0;
      let tint = 0;
      let farthest = -1;
      for (let i = 0; i < FINER; i++) {
        const [height, colour] = vital.sample(lab, ago + (span * i) / FINER, NIGHT_RATE);
        const far = Math.abs(height - state.last);
        if (far > farthest) {
          farthest = far;
          kept = height;
          tint = colour;
        }
      }
      state.last = kept;
      data[k * 4] = kept;
      data[k * 4 + 1] = tint;
      data[k * 4 + 3] = 1;
    }

    /** A whole lap at once, ending at the head, as if it had just been drawn. */
    function fill() {
      const each = RIBBON_LAP_TIME / N;
      for (let back = N - 1; back >= 0; back--) {
        write(wrap(Math.floor(state.at) - lab.sweep * back), back * each, each);
      }
      state.filled = lab.vital;
    }

    if (lab.still) {
      // Nothing travels: the lap is drawn whole, and again when the vital changes.
      if (state.filled !== lab.vital) {
        fill();
        texture.needsUpdate = true;
      }
    } else {
      // The page opens with a lap already drawn, not an empty band.
      if (state.filled < 0) fill();

      const dt = Math.min(delta, 0.1);
      const before = Math.floor(state.at);
      state.at += lab.sweep * (dt / RIBBON_LAP_TIME) * N;
      const crossed = Math.abs(Math.floor(state.at) - before);
      for (let j = 1; j <= crossed; j++) {
        write(wrap(before + lab.sweep * j), dt * (1 - j / crossed), dt / crossed);
      }
      state.at = ((state.at % N) + N) % N;

      // The stretch just ahead of the head is wiped.
      for (let g = 1; g <= GAP; g++) {
        data[wrap(Math.floor(state.at) + lab.sweep * g) * 4 + 3] = 0;
      }
      texture.needsUpdate = true;
    }

    material.uniforms.uHead.value = (state.at + 0.5) / N;
    material.uniforms.uSweep.value = lab.sweep;
  });

  return (
    <mesh
      geometry={geometry}
      material={trace.material}
      frustumCulled={false}
      raycast={() => null}
    />
  );
}
