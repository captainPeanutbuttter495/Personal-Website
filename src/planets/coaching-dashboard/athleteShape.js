// src/planets/coaching-dashboard/athleteShape.js
// The athlete's body as a cloud of points. Each point belongs to a part of
// the body (a bone between two joints, or a ball round one joint) and knows
// where on that part it sits, so the shader can place it from the joints
// alone and the figure can move without being rebuilt.
import * as THREE from "three";

import { JOINT } from "./poses";

/* ============================================================
   🧵 THE SMART SHIRT (EDIT THESE)
   The torso is the shirt: its points lie in rows and columns,
   as threads do. The sensors sit on it.
   along - how far up the torso, from the hips (0) to the chest (1)
   angle - where round it, in degrees: 0 is the right side, 90
           the front, 180 the left, 270 the back; null for a band
           that goes all the way round
   ============================================================ */

export const THREAD_ROWS = 18;
export const THREAD_COLUMNS = 12;

export const SENSORS = [
  { id: "heart", along: 0.76, angle: 112, points: 9 },
  { id: "breath", along: 0.5, angle: null, points: 46 },
  { id: "motion", along: 0.92, angle: 270, points: 7 },
];
export const SENSOR = { heart: 0, breath: 1, motion: 2 };

// Roughly where each sensor is on a standing athlete, from the spot under
// the hips: [forward, up, to the right]. A scan lights each as it passes.
export const SENSOR_SPOTS = [
  [0.2, 1.34, -0.07],
  [0.06, 1.21, 0],
  [-0.01, 1.42, 0],
];

const TORSO = { a: "pelvis", b: "chest", ra: 0.165, rb: 0.205, flat: 0.6 };
const TORSO_LENGTH = 0.52;

/* The parts. ra and rb are how thick a part is at each end; share is its
   share of the points; shirt marks the parts the shirt covers; across marks
   a part that lies from side to side. A part whose two joints are the same
   is a ball. */
const PARTS = [
  { ...TORSO, share: 0.27, shirt: true, torso: true },
  { a: "shL", b: "shR", ra: 0.075, rb: 0.075, share: 0.045, shirt: true, across: true },
  { a: "hipL", b: "hipR", ra: 0.105, rb: 0.105, share: 0.04, across: true },
  { a: "chest", b: "head", ra: 0.06, rb: 0.05, share: 0.02 },
  { a: "head", b: "head", ra: 0.115, share: 0.07 },
  { a: "shR", b: "elR", ra: 0.055, rb: 0.045, share: 0.045 },
  { a: "shL", b: "elL", ra: 0.055, rb: 0.045, share: 0.045 },
  { a: "elR", b: "haR", ra: 0.043, rb: 0.034, share: 0.04 },
  { a: "elL", b: "haL", ra: 0.043, rb: 0.034, share: 0.04 },
  { a: "haR", b: "haR", ra: 0.05, share: 0.012 },
  { a: "haL", b: "haL", ra: 0.05, share: 0.012 },
  { a: "hipR", b: "knR", ra: 0.09, rb: 0.062, share: 0.075 },
  { a: "hipL", b: "knL", ra: 0.09, rb: 0.062, share: 0.075 },
  { a: "knR", b: "anR", ra: 0.06, rb: 0.04, share: 0.06 },
  { a: "knL", b: "anL", ra: 0.06, rb: 0.04, share: 0.06 },
  { a: "anR", b: "toR", ra: 0.045, rb: 0.035, share: 0.02 },
  { a: "anL", b: "toL", ra: 0.045, rb: 0.035, share: 0.02 },
];

const KIND = { body: 0, thread: 1, sensor: 2 };
const TAU = Math.PI * 2;
const HEART = SENSORS[SENSOR.heart];

/** How far a place on the torso is from the heart's sensor: 0 at it, 1 far off. */
function reachFromHeart(along, angle) {
  const up = (along - HEART.along) * TORSO_LENGTH;
  let round = Math.abs(angle - THREE.MathUtils.degToRad(HEART.angle)) % TAU;
  if (round > Math.PI) round = TAU - round;
  return Math.min(1, Math.hypot(up, round * 0.19) / 0.62);
}

/**
 * The points of the body, as a geometry the athlete's shader reads.
 * @param {number} count - about how many points to make
 */
export function buildAthlete(count) {
  const bone = [];
  const along = [];
  const offset = [];
  const look = []; // kind, reach from the heart, which sensor (-1 for none), a random number
  const across = [];

  function add(part, t, u, v, lift, kind, reach = 1, sensor = -1) {
    bone.push(JOINT[part.a], JOINT[part.b]);
    along.push(t);
    offset.push(u, v, lift);
    look.push(kind, reach, sensor, Math.random());
    across.push(part.across ? 1 : 0);
  }

  /** A point on the torso, `out` times as far from its middle as the cloth. */
  function addOnTorso(t, angle, kind, reach, sensor, out = 1) {
    const radius = THREE.MathUtils.lerp(TORSO.ra, TORSO.rb, t) * out;
    add(
      TORSO,
      t,
      -Math.sin(angle) * radius * TORSO.flat, // toward the back
      Math.cos(angle) * radius, // toward the right
      0,
      kind,
      reach,
      sensor,
    );
  }

  const total = PARTS.reduce((sum, part) => sum + part.share, 0);

  for (const part of PARTS) {
    const points = Math.round((count * part.share) / total);

    for (let i = 0; i < points; i++) {
      if (part.a === part.b) {
        // A ball: anywhere on it.
        const y = Math.random() * 2 - 1;
        const ring = Math.sqrt(1 - y * y);
        const round = Math.random() * TAU;
        add(
          part,
          0,
          -Math.cos(round) * ring * part.ra,
          Math.sin(round) * ring * part.ra,
          y * part.ra,
          KIND.body,
        );
      } else if (part.torso) {
        // The shirt: most points lie on a row of thread, the rest on a column.
        let t = Math.random();
        let angle = Math.random() * TAU;
        if (Math.random() < 0.62) {
          t = (Math.floor(t * THREAD_ROWS) + 0.5) / THREAD_ROWS;
        } else {
          angle = (Math.floor((angle / TAU) * THREAD_COLUMNS) / THREAD_COLUMNS) * TAU;
        }
        addOnTorso(t, angle, KIND.thread, reachFromHeart(t, angle));
      } else {
        const t = Math.random();
        const angle = Math.random() * TAU;
        const radius = THREE.MathUtils.lerp(part.ra, part.rb, t);
        add(
          part,
          t,
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          0,
          part.shirt ? KIND.thread : KIND.body,
          part.shirt ? 0.5 : 1,
        );
      }
    }
  }

  // The sensors, standing a little proud of the cloth.
  SENSORS.forEach((sensor, index) => {
    for (let i = 0; i < sensor.points; i++) {
      const band = sensor.angle === null;
      const angle = band
        ? (i / sensor.points) * TAU
        : THREE.MathUtils.degToRad(sensor.angle + (Math.random() - 0.5) * 14);
      const t = sensor.along + (band ? 0 : (Math.random() - 0.5) * 0.04);
      addOnTorso(t, angle, KIND.sensor, 0, index, 1.04);
    }
  });

  const made = along.length;
  const geometry = new THREE.BufferGeometry();
  // The shader works out where each point is; three still wants positions.
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(new Float32Array(made * 3), 3),
  );
  geometry.setAttribute("aBone", new THREE.Float32BufferAttribute(bone, 2));
  geometry.setAttribute("aAlong", new THREE.Float32BufferAttribute(along, 1));
  geometry.setAttribute("aOffset", new THREE.Float32BufferAttribute(offset, 3));
  geometry.setAttribute("aLook", new THREE.Float32BufferAttribute(look, 4));
  geometry.setAttribute("aAcross", new THREE.Float32BufferAttribute(across, 1));
  return geometry;
}
