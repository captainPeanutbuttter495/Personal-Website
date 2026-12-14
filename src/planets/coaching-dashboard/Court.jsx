// src/planets/coaching-dashboard/Court.jsx
// The floor: ruled like the paper a monitor's trace is printed on, with the
// lines of a volleyball court drawn over it. It brightens a little with
// every heartbeat, a ring goes out from under the athlete's feet with each
// one, a shot that lands sends a ripple across it, and the last few shots
// stay as marks.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { SIGNAL_COLORS, shared } from "./shared";
import {
  ATTACK_LINE,
  BEAT_RING_REACH,
  BEAT_RING_SPEED,
  COLORS,
  COURT_FILL,
  COURT_LENGTH,
  COURT_WIDTH,
  FLOOR_BEAT,
  FLOOR_POOL,
  FLOOR_SIZE,
  GRID_MAJOR,
  GRID_MINOR,
  GRID_OPACITY,
  LINE_WIDTH,
  MARKS_KEPT,
  MARK_RADIUS,
  RIPPLE_SLOTS,
  RIPPLE_SPEED,
} from "./tuning";

const MARK_TIME = 1.2; // seconds a mark takes to settle from bright to faint

function buildMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uLine: { value: new THREE.Color(COLORS.teal) },
      uMark: { value: new THREE.Color(COLORS.ice) },
      uHalf: { value: new THREE.Vector2(COURT_LENGTH / 2, COURT_WIDTH / 2) },
      uAttack: { value: ATTACK_LINE },
      uLineWidth: { value: LINE_WIDTH },
      uGrid: { value: new THREE.Vector3(GRID_MINOR, GRID_MAJOR, GRID_OPACITY) },
      uFloorBeat: { value: FLOOR_BEAT },
      uFill: { value: new THREE.Vector2(COURT_FILL, FLOOR_POOL) }, // the court, and the pool round it
      // The ring from the athlete's feet: where, how wide, how strong.
      uBeatRing: { value: new THREE.Vector4() },
      // Each ripple: where, how wide, how strong. And its colour.
      uRipples: {
        value: Array.from({ length: RIPPLE_SLOTS }, () => new THREE.Vector4()),
      },
      uRippleColors: {
        value: Array.from({ length: RIPPLE_SLOTS }, () => new THREE.Color()),
      },
      // Each mark: where, and how strong.
      uMarks: {
        value: Array.from({ length: MARKS_KEPT }, () => new THREE.Vector3()),
      },
      uMarkRadius: { value: MARK_RADIUS },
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
      uniform vec3 uLine, uMark, uGrid;
      uniform vec2 uHalf, uFill;
      uniform float uAttack, uLineWidth, uFloorBeat, uBeat, uMarkRadius;
      uniform vec4 uBeatRing;
      uniform vec4 uRipples[${RIPPLE_SLOTS}];
      uniform vec3 uRippleColors[${RIPPLE_SLOTS}];
      uniform vec3 uMarks[${MARKS_KEPT}];
      varying vec2 vPlace;

      // 1 on a line of half-width w that lies where d is 0, with soft edges.
      float stroke(float d, float w) {
        float soft = max(fwidth(d), 0.0005);
        return 1.0 - smoothstep(w - soft, w + soft, abs(d));
      }

      // The lines of a square grid, a pixel or so wide. It fades out where
      // the squares get too small on screen to be told apart.
      float grid(vec2 p, float size) {
        vec2 off = abs(fract(p / size - 0.5) - 0.5) * size;
        vec2 soft = fwidth(p);
        vec2 lines = 1.0 - smoothstep(vec2(0.0), max(soft * 1.4, vec2(0.00001)), off);
        float crowded = smoothstep(size * 0.12, size * 0.45, max(soft.x, soft.y));
        return max(lines.x, lines.y) * (1.0 - crowded);
      }

      void main() {
        vec2 p = vPlace;
        vec2 a = abs(p);

        // The paper: small squares, and every fifth line heavier. It fades
        // into the dark away from the court.
        float away = length(p * vec2(1.0, 1.45));
        float fade = 1.0 - smoothstep(10.0, 19.0, away);
        float paper = (grid(p, uGrid.x) + 2.0 * grid(p, uGrid.y)) * uGrid.z * fade;

        // The court: its edge, the line under the net and the two attack lines.
        float inside = step(a.x, uHalf.x) * step(a.y, uHalf.y);
        float w = uLineWidth * 0.5;
        float edge = stroke(max(a.x - uHalf.x, a.y - uHalf.y), w);
        float lines = edge + inside * (stroke(p.x, w) + stroke(a.x - uAttack, w));

        float beat = 1.0 + uFloorBeat * uBeat;
        float pool = uFill.y * exp(-(away / 11.0) * (away / 11.0));
        vec3 color = uLine * (paper * beat + pool + inside * uFill.x + min(lines, 1.0) * 0.85 * beat);

        // The ring that goes out from under the athlete with each beat.
        float out_ = length(p - uBeatRing.xy);
        float fromRing = (out_ - uBeatRing.z) / 0.3;
        float ring = exp(-fromRing * fromRing) * uBeatRing.w;
        color += uLine * ring * (0.1 + paper * 6.0);

        // Ripples from where shots have landed.
        for (int i = 0; i < ${RIPPLE_SLOTS}; i++) {
          vec4 ripple = uRipples[i];
          if (ripple.w <= 0.0) continue;
          float d = length(p - ripple.xy);
          float fromBand = (d - ripple.z) / 0.2;
          float band = exp(-fromBand * fromBand) * ripple.w;
          color += uRippleColors[i] * band * (0.55 + paper * 9.0);
        }

        // The marks they left: a small ring round a dot.
        for (int i = 0; i < ${MARKS_KEPT}; i++) {
          vec3 mark = uMarks[i];
          if (mark.z <= 0.0) continue;
          float d = length(p - mark.xy);
          // Fixed soft edges here: a width taken from the screen (fwidth)
          // cannot be worked out inside a loop.
          float shape = (1.0 - smoothstep(0.014, 0.034, abs(d - uMarkRadius)))
            + (1.0 - smoothstep(0.035, 0.07, d));
          color += uMark * shape * mark.z;
        }

        gl_FragColor = vec4(color, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/** @param {Object} props.lab - the scene's state */
export default function Court({ lab }) {
  const material = useMemo(() => buildMaterial(), []);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const { uniforms } = material;
    const { time, athlete } = lab;

    // With motion kept down no ring goes out.
    const radius = (time - lab.beatAt) * BEAT_RING_SPEED;
    const left = lab.still ? 0 : Math.max(0, 1 - radius / BEAT_RING_REACH);
    uniforms.uBeatRing.value.set(athlete.x, athlete.z, radius, left * left * FLOOR_BEAT);

    for (let i = 0; i < RIPPLE_SLOTS; i++) {
      const ripple = lab.ripples[i];
      if (!ripple) {
        uniforms.uRipples.value[i].set(0, 0, 0, 0);
        continue;
      }
      // With motion kept down a ripple does not spread: a ring lights up
      // where the shot landed and fades.
      const gone = ((time - ripple.at) * RIPPLE_SPEED) / ripple.reach;
      const width = lab.still ? 0.8 : gone * ripple.reach;
      uniforms.uRipples.value[i].set(ripple.x, ripple.z, width, (1 - gone) ** 1.5);
      uniforms.uRippleColors.value[i].copy(SIGNAL_COLORS[ripple.tint]);
    }

    for (let i = 0; i < MARKS_KEPT; i++) {
      const mark = lab.marks[i];
      if (!mark) {
        uniforms.uMarks.value[i].set(0, 0, 0);
        continue;
      }
      // Bright as it lands, then faint; and fainter the older it is in the
      // list, so the oldest is nearly gone when it makes way.
      const fresh = Math.max(0, 1 - (time - mark.at) / MARK_TIME);
      const rank = (i + 1 + MARKS_KEPT - lab.marks.length) / MARKS_KEPT;
      uniforms.uMarks.value[i].set(mark.x, mark.z, 0.16 + 0.34 * rank + 0.9 * fresh);
    }
  });

  return (
    <mesh rotation-x={-Math.PI / 2} material={material} raycast={() => null}>
      <planeGeometry args={FLOOR_SIZE} />
    </mesh>
  );
}
