// src/galaxy/Comet.jsx
// Comets that every so often make a slow pass round the centre planet, one to
// a few at a time: a bright head and a long tail of glowing particles that
// trails behind it, its far end bending away from the centre. Each pass flies above or below the
// rings, so it never crosses a planet.
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  COMET_BRIGHTNESS,
  COMET_CLOSEST_MAX,
  COMET_CLOSEST_MIN,
  COMET_COMA_RADIUS,
  COMET_FIRST_DELAY,
  COMET_GAP_MAX,
  COMET_GAP_MIN,
  COMET_GROUP_MAX,
  COMET_GROUP_MIN,
  COMET_GROUP_STAGGER,
  COMET_HEAD_COLOR,
  COMET_HEAD_SIZE,
  COMET_HEIGHT_MAX,
  COMET_HEIGHT_MIN,
  COMET_LEAN,
  COMET_PARTICLES,
  COMET_PASS_DURATION,
  COMET_RANGE,
  COMET_TAIL_COLOR,
  COMET_TAIL_CURVE,
  COMET_TAIL_FLOW,
  COMET_TAIL_LENGTH,
  COMET_TAIL_SPREAD,
} from "./tuning";

// Share of the particles that make the cloud round the head.
const COMA_SHARE = 0.12;
// The pass fades in over this much of its start, and out over its end.
const FADE_PORTION = 0.12;
// Far out, the tail shrinks to this much of its full length.
const FAR_TAIL_SCALE = 0.35;

// A group can still be flying when the next one sets off.
const POOL_SIZE =
  COMET_GROUP_MAX *
  Math.ceil(1 + (COMET_PASS_DURATION + COMET_GROUP_STAGGER) / COMET_GAP_MIN);

const KIND_TAIL = 0;
const KIND_COMA = 1;
const KIND_HEAD = 2;

function between(min, max) {
  return min + Math.random() * (max - min);
}

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/* ---------- the path: a parabola round the centre axis ---------- */

// With `s` the distance along the parabola's straight axis and `q` the
// closest approach, the comet is at (q - s²/4q, s) in the path's own flat
// frame, and the centre is at the parabola's focus.

/** Length of the path from its closest point out to `s`. */
function pathLength(s, q) {
  const x = s / (2 * q);
  return q * (x * Math.sqrt(1 + x * x) + Math.asinh(x));
}

/** The `s` that lies `length` along the path from its closest point. */
function pathPoint(length, q, guess) {
  let s = guess;
  for (let i = 0; i < 5; i++) {
    const x = s / (2 * q);
    s -= (pathLength(s, q) - length) / Math.sqrt(1 + x * x);
  }
  return s;
}

/** Picks a new path, from a new direction, starting at `time`. */
function startPass(pass, time) {
  const q = between(COMET_CLOSEST_MIN, COMET_CLOSEST_MAX);
  const angle = Math.random() * Math.PI * 2;
  const direction = Math.random() < 0.5 ? 1 : -1;

  pass.active = true;
  pass.startedAt = time;
  pass.closest = q;
  pass.reach = Math.sqrt(4 * q * (COMET_RANGE - q));
  pass.halfLength = pathLength(pass.reach, q);
  // above or below the rings
  pass.height =
    between(COMET_HEIGHT_MIN, COMET_HEIGHT_MAX) *
    (Math.random() < 0.5 ? 1 : -1);
  pass.lean = between(-COMET_LEAN, COMET_LEAN);
  pass.towards.set(Math.cos(angle), 0, Math.sin(angle));
  pass.along
    .set(-Math.sin(angle), 0, Math.cos(angle))
    .multiplyScalar(direction);
}

/** The particles, shared by every comet. */
function buildGeometry() {
  const count = COMET_PARTICLES;
  const comaCount = Math.floor(count * COMA_SHARE);

  const position = new Float32Array(count * 3); // unused, three needs it
  const seed = new Float32Array(count * 4); // phase, angle, radius, speed
  const size = new Float32Array(count);
  const kind = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    seed[i * 4] = Math.random();
    seed[i * 4 + 1] = Math.random();
    // squared: most particles hug the middle, a few drift wide
    seed[i * 4 + 2] = Math.random() ** 2;
    seed[i * 4 + 3] = 0.6 + Math.random() * 0.8;

    if (i === 0) {
      kind[i] = KIND_HEAD;
      size[i] = COMET_HEAD_SIZE;
    } else if (i <= comaCount) {
      kind[i] = KIND_COMA;
      size[i] = 1.2 + Math.random() * 2.0;
    } else {
      kind[i] = KIND_TAIL;
      size[i] = 0.8 + Math.random() * 1.8;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geometry.setAttribute("aKind", new THREE.BufferAttribute(kind, 1));
  return geometry;
}

/** One per comet: its uniforms say where that comet is. */
function buildMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: tex },
      uHead: { value: new THREE.Vector3() },
      uTail: { value: new THREE.Vector3(1, 0, 0) },
      uBend: { value: new THREE.Vector3(0, 0, 1) },
      uFade: { value: 0 },
      uTailLength: { value: COMET_TAIL_LENGTH },
      uSpread: { value: COMET_TAIL_SPREAD },
      uCurve: { value: COMET_TAIL_CURVE },
      uFlow: { value: COMET_TAIL_FLOW },
      uComa: { value: COMET_COMA_RADIUS },
      uHeadColor: { value: new THREE.Color(COMET_HEAD_COLOR) },
      uTailColor: { value: new THREE.Color(COMET_TAIL_COLOR) },
      uBrightness: { value: COMET_BRIGHTNESS },
    },
    vertexShader: `
      attribute vec4 aSeed;
      attribute float aSize, aKind;
      uniform float uTime, uTailLength, uSpread, uCurve, uFlow, uComa;
      uniform vec3 uHead, uTail, uBend;
      varying float vAlpha;
      varying float vHeat; // 1 = head colour, 0 = tail colour

      void main() {
        vec3 p = uHead;
        float pointSize = aSize;
        float angle = aSeed.y * 6.2832;

        if (aKind < 0.5) {
          // tail: each particle streams from the head to the tail's end
          float t = fract(aSeed.x + uTime * uFlow * aSeed.w);

          // two directions across the tail
          vec3 sideA = normalize(cross(uTail, vec3(0.0, 1.0, 0.0)));
          vec3 sideB = cross(uTail, sideA);
          float radius = aSeed.z * uSpread * (0.12 + t);

          p += uTail * (t * uTailLength);
          p += (sideA * cos(angle) + sideB * sin(angle)) * radius;
          // the far end is pushed away from the centre, so the tail curves
          p += uBend * (t * t * uCurve * uTailLength);

          vAlpha = 0.55 * pow(1.0 - t, 1.5);
          vHeat = pow(1.0 - t, 3.0);
          pointSize *= mix(1.0, 0.55, t);
        } else if (aKind < 1.5) {
          // coma: a soft ball round the head
          float z = aSeed.x * 2.0 - 1.0;
          float ring = sqrt(1.0 - z * z);
          p += vec3(ring * cos(angle), z, ring * sin(angle)) * (aSeed.z * uComa);

          float twinkle = 0.8 + 0.2 * sin(uTime * 3.0 * aSeed.w + angle);
          vAlpha = 0.7 * (1.0 - aSeed.z) * twinkle;
          vHeat = 1.0;
        } else {
          // the head itself
          vAlpha = 1.0;
          vHeat = 1.0;
        }

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        // capped, so a comet passing right by the camera does not fill the view
        gl_PointSize = min(pointSize * (220.0 / -mv.z), 96.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTexture;
      uniform vec3 uHeadColor, uTailColor;
      uniform float uBrightness, uFade;
      varying float vAlpha;
      varying float vHeat;
      void main() {
        vec4 tex = texture2D(uTexture, gl_PointCoord);
        vec3 color = mix(uTailColor, uHeadColor, vHeat);
        gl_FragColor = vec4(color * tex.rgb * uBrightness, tex.a * vAlpha * uFade);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/** Moves one comet along its pass. False once the pass is over. */
function flyComet(pass, material, time) {
  const progress = (time - pass.startedAt) / COMET_PASS_DURATION;
  if (progress < 0) return false; // waiting its turn in the group
  if (progress >= 1) {
    pass.active = false;
    return false;
  }

  // Even speed: go by distance along the path, then find where that is.
  const q = pass.closest;
  const mid = progress * 2 - 1; // -1 to 1
  const s = pathPoint(mid * pass.halfLength, q, mid * pass.reach);

  const u = material.uniforms;
  const head = u.uHead.value;
  head
    .copy(pass.towards)
    .multiplyScalar(q - (s * s) / (4 * q))
    .addScaledVector(pass.along, s);
  head.y = pass.height + (pass.lean * s) / pass.reach;

  // The tail's far end bends away from the centre.
  u.uBend.value.copy(head).normalize();

  // The tail trails behind: opposite the way the comet is moving.
  const back = u.uTail.value;
  back
    .copy(pass.towards)
    .multiplyScalar(s / (2 * q))
    .addScaledVector(pass.along, -1);
  back.y = -pass.lean / pass.reach;
  back.normalize();

  u.uTime.value = time;
  u.uFade.value =
    smoothstep(0, FADE_PORTION, progress) *
    (1 - smoothstep(1 - FADE_PORTION, 1, progress));
  u.uTailLength.value =
    COMET_TAIL_LENGTH *
    THREE.MathUtils.lerp(
      1,
      FAR_TAIL_SCALE,
      smoothstep(COMET_CLOSEST_MAX, COMET_RANGE, head.length()),
    );

  return true;
}

export default function Comet() {
  const pointsRefs = useRef([]);
  const stateRef = useRef(null);
  const still = useMemo(() => prefersReducedMotion(), []);
  const tex = useMemo(() => createStarTexture(), []);
  const geometry = useMemo(() => buildGeometry(), []);
  const materials = useMemo(
    () => Array.from({ length: POOL_SIZE }, () => buildMaterial(tex)),
    [tex],
  );

  useFrame(({ clock }) => {
    if (still) return;
    const time = clock.elapsedTime;

    if (!stateRef.current) {
      stateRef.current = {
        nextAt: time + COMET_FIRST_DELAY,
        passes: Array.from({ length: POOL_SIZE }, () => ({
          active: false,
          towards: new THREE.Vector3(), // from the centre to the closest point
          along: new THREE.Vector3(), // the way it travels at the closest point
        })),
      };
    }
    const state = stateRef.current;

    // Time for the next group: send off a few comets, a little apart.
    if (time >= state.nextAt) {
      state.nextAt = time + between(COMET_GAP_MIN, COMET_GAP_MAX);
      const size = Math.round(between(COMET_GROUP_MIN, COMET_GROUP_MAX));
      let sent = 0;
      for (const pass of state.passes) {
        if (sent >= size) break;
        if (pass.active) continue;
        const wait = sent === 0 ? 0 : between(0, COMET_GROUP_STAGGER);
        startPass(pass, time + wait);
        sent++;
      }
    }

    state.passes.forEach((pass, i) => {
      const points = pointsRefs.current[i];
      if (!points) return;
      points.visible = pass.active && flyComet(pass, materials[i], time);
    });
  });

  if (still) return null;

  // No pointer handlers on purpose: clicks pass through to the planets.
  return materials.map((material, i) => (
    <points
      key={i}
      ref={(el) => {
        pointsRefs.current[i] = el;
      }}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      visible={false}
    />
  ));
}
