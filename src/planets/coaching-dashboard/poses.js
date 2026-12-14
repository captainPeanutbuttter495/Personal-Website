// src/planets/coaching-dashboard/poses.js
// How the athlete stands and moves. A pose is where each joint is, measured
// from the spot on the floor under the hips: [forward, up, to the right], in
// metres. The athlete faces the net. A move is a string of poses timed
// against the moment the ball is met.
import { BLOCK_JUMP, SPIKE_JUMP } from "./tuning";

export const JOINTS = [
  "pelvis", "chest", "neck", "head",
  "shR", "elR", "haR",
  "shL", "elL", "haL",
  "hipR", "knR", "anR", "toR",
  "hipL", "knL", "anL", "toL",
];

export const JOINT = Object.fromEntries(JOINTS.map((name, i) => [name, i]));

/**
 * A pose from its spine and its right side; the left side mirrors the right
 * unless it is given.
 */
function pose(parts) {
  const mirrored = ([x, y, z]) => [x, y, -z];
  const full = {
    ...parts,
    shL: parts.shL ?? mirrored(parts.shR),
    elL: parts.elL ?? mirrored(parts.elR),
    haL: parts.haL ?? mirrored(parts.haR),
    hipL: parts.hipL ?? mirrored(parts.hipR),
    knL: parts.knL ?? mirrored(parts.knR),
    anL: parts.anL ?? mirrored(parts.anR),
    toL: parts.toL ?? mirrored(parts.toR),
  };
  return new Float32Array(JOINTS.flatMap((name) => full[name]));
}

/* ============================================================
   🧍 POSES (EDIT THESE)
   ============================================================ */

export const POSES = {
  // Waiting: knees a little bent, hands in front.
  ready: pose({
    pelvis: [0, 0.96, 0], chest: [0.12, 1.46, 0], neck: [0.15, 1.58, 0], head: [0.19, 1.73, 0],
    shR: [0.12, 1.47, 0.21], elR: [0.26, 1.22, 0.29], haR: [0.5, 1.16, 0.2],
    hipR: [0, 0.93, 0.11], knR: [0.2, 0.52, 0.17], anR: [0.02, 0.08, 0.21], toR: [0.22, 0.03, 0.23],
  }),
  // Sunk low before a jump, arms swung back.
  load: pose({
    pelvis: [-0.05, 0.78, 0], chest: [0.22, 1.22, 0], neck: [0.27, 1.33, 0], head: [0.33, 1.47, 0],
    shR: [0.22, 1.23, 0.21], elR: [0.02, 1.1, 0.27], haR: [-0.26, 1.12, 0.26],
    hipR: [-0.05, 0.76, 0.11], knR: [0.24, 0.44, 0.17], anR: [0.02, 0.08, 0.21], toR: [0.22, 0.03, 0.23],
  }),
  // In the air: back arched, hitting arm drawn back, the other pointing up.
  jump: pose({
    pelvis: [0, 1.02, 0], chest: [-0.04, 1.53, 0], neck: [-0.04, 1.66, 0], head: [-0.02, 1.81, 0],
    shR: [-0.06, 1.54, 0.21], elR: [-0.22, 1.72, 0.3], haR: [-0.12, 1.98, 0.24],
    shL: [-0.02, 1.54, -0.21], elL: [0.16, 1.8, -0.2], haL: [0.3, 2.08, -0.16],
    hipR: [0, 0.99, 0.11], knR: [-0.06, 0.56, 0.13], anR: [-0.38, 0.36, 0.13], toR: [-0.52, 0.24, 0.13],
    hipL: [0, 0.99, -0.11], knL: [0.06, 0.55, -0.13], anL: [-0.22, 0.25, -0.13], toL: [-0.32, 0.1, -0.13],
  }),
  // The hit: the arm at full reach, the other pulled down.
  swing: pose({
    pelvis: [0, 1.02, 0], chest: [0.1, 1.52, 0], neck: [0.13, 1.64, 0], head: [0.17, 1.79, 0],
    shR: [0.12, 1.54, 0.2], elR: [0.24, 1.86, 0.2], haR: [0.36, 2.18, 0.16],
    shL: [0.1, 1.5, -0.21], elL: [0.22, 1.28, -0.28], haL: [0.16, 1.06, -0.22],
    hipR: [0, 0.99, 0.11], knR: [0.1, 0.56, 0.13], anR: [0, 0.16, 0.13], toR: [0.16, 0.06, 0.13],
    hipL: [0, 0.99, -0.11], knL: [0.14, 0.58, -0.13], anL: [0.06, 0.18, -0.13], toL: [0.22, 0.08, -0.13],
  }),
  // Both arms straight up at the net.
  block: pose({
    pelvis: [0, 1, 0], chest: [0.03, 1.51, 0], neck: [0.04, 1.63, 0], head: [0.03, 1.78, 0],
    shR: [0.04, 1.53, 0.2], elR: [0.1, 1.86, 0.22], haR: [0.2, 2.18, 0.2],
    hipR: [0, 0.97, 0.11], knR: [0.03, 0.54, 0.12], anR: [-0.04, 0.14, 0.12], toR: [0.1, 0.02, 0.12],
  }),
  // Coming down: knees taking it, arms low.
  land: pose({
    pelvis: [0, 0.84, 0], chest: [0.16, 1.32, 0], neck: [0.2, 1.43, 0], head: [0.25, 1.58, 0],
    shR: [0.16, 1.33, 0.21], elR: [0.28, 1.08, 0.28], haR: [0.44, 0.92, 0.22],
    hipR: [0, 0.82, 0.11], knR: [0.24, 0.46, 0.17], anR: [0.02, 0.08, 0.21], toR: [0.22, 0.03, 0.23],
  }),
  // A low lunge, arms straight out together as a platform.
  dig: pose({
    pelvis: [-0.05, 0.58, 0], chest: [0.3, 0.92, 0], neck: [0.37, 1.01, 0], head: [0.46, 1.13, 0],
    shR: [0.3, 0.93, 0.2], elR: [0.56, 0.7, 0.12], haR: [0.8, 0.52, 0.03],
    hipR: [-0.05, 0.56, 0.12], knR: [0.36, 0.4, 0.3], anR: [0.3, 0.07, 0.34], toR: [0.5, 0.03, 0.36],
    hipL: [-0.05, 0.56, -0.12], knL: [0.3, 0.36, -0.32], anL: [0.1, 0.07, -0.4], toL: [0.3, 0.03, -0.42],
  }),
};

/* ============================================================
   🏐 MOVES (EDIT THESE)
   keys    - [seconds from the moment the ball is met, pose]
   contact - where the ball is met, from the spot under the hips
             (before the jump is added)
   jump    - how high the jump is
   ============================================================ */

export const MOVES = {
  spike: {
    keys: [
      [-0.95, "ready"], [-0.62, "load"], [-0.4, "load"], [-0.2, "jump"],
      [-0.03, "swing"], [0.12, "swing"], [0.42, "land"], [0.62, "land"], [1.05, "ready"],
    ],
    contact: [0.4, 2.27, 0.16],
    jump: SPIKE_JUMP,
  },
  block: {
    keys: [
      [-0.8, "ready"], [-0.56, "load"], [-0.4, "load"], [-0.2, "block"],
      [0.18, "block"], [0.42, "land"], [0.6, "land"], [1, "ready"],
    ],
    contact: [0.24, 2.24, 0],
    jump: BLOCK_JUMP,
  },
  dig: {
    keys: [[-0.7, "ready"], [-0.3, "dig"], [0.22, "dig"], [0.8, "ready"]],
    contact: [0.82, 0.6, 0],
    jump: 0,
  },
};

export const MOVE_NAMES = Object.keys(MOVES);

const GRAVITY = 9.81;

/** How far off the floor the athlete is, `since` seconds after the ball is met. */
export function jumpHeight(move, since) {
  const { jump } = MOVES[move];
  if (!jump) return 0;
  // Up and down as a thrown thing goes, at its highest as the ball is met.
  const air = Math.sqrt((2 * jump) / GRAVITY);
  const share = since / air;
  return Math.abs(share) >= 1 ? 0 : jump * (1 - share * share);
}

/**
 * The pose `since` seconds after the ball is met, written into `target` (one
 * number for each of a joint's three measures). Before the first key and
 * after the last it is the pose of that key.
 */
export function poseAt(move, since, target) {
  const { keys } = MOVES[move];
  let from = keys[0];
  let to = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (since >= keys[i][0] && since <= keys[i + 1][0]) {
      from = keys[i];
      to = keys[i + 1];
      break;
    }
  }
  if (since <= keys[0][0]) to = from;
  if (since >= keys[keys.length - 1][0]) from = to;

  const span = to[0] - from[0];
  const gone = span > 0 ? Math.min(1, Math.max(0, (since - from[0]) / span)) : 1;
  const eased = gone * gone * (3 - 2 * gone);
  const a = POSES[from[1]];
  const b = POSES[to[1]];
  for (let i = 0; i < target.length; i++) target[i] = a[i] + (b[i] - a[i]) * eased;
  return target;
}
