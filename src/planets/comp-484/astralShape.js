// src/planets/comp-484/astralShape.js
// The figure of light that leaves the core: someone sitting cross-legged,
// hands on knees, made of points. Measured in the figure's own height: the
// ground it sits on is 0 and the top of its head is 1. It faces +z.
import { seededRandom } from "../../shared/seededRandom";

// Each part is a rod from one point to another with a thickness, and a share
// of the points. A rod whose ends are the same point is a ball.
const HEAD = [0, 0.87, 0];
const PARTS = [
  { from: HEAD, to: HEAD, radius: 0.105, share: 0.13 },
  { from: [0, 0.72, 0], to: [0, 0.78, 0], radius: 0.04, share: 0.02 }, // neck
  { from: [0, 0.38, 0], to: [0, 0.6, 0], radius: 0.15, share: 0.27 }, // chest and belly
  { from: [-0.19, 0.67, 0], to: [0.19, 0.67, 0], radius: 0.055, share: 0.07 }, // shoulders
  { from: [-0.1, 0.17, 0], to: [0.1, 0.17, 0], radius: 0.11, share: 0.07 }, // hips
];

// Arms and legs, given for the right side and mirrored for the left.
const LIMBS = [
  { from: [0.22, 0.65, 0], to: [0.3, 0.42, 0.05], radius: 0.045, share: 0.04 }, // upper arm
  { from: [0.3, 0.42, 0.05], to: [0.37, 0.2, 0.2], radius: 0.038, share: 0.04 }, // forearm, hand on the knee
  { from: [0.1, 0.14, 0.02], to: [0.43, 0.1, 0.22], radius: 0.075, share: 0.075 }, // thigh
  { from: [0.43, 0.09, 0.22], to: [-0.12, 0.07, 0.3], radius: 0.058, share: 0.065 }, // shin, crossing over
];

for (const limb of LIMBS) {
  PARTS.push(limb, {
    ...limb,
    from: [-limb.from[0], limb.from[1], limb.from[2]],
    to: [-limb.to[0], limb.to[1], limb.to[2]],
  });
}

const TOTAL = PARTS.reduce((sum, part) => sum + part.share, 0);

/**
 * @param {number} count - points in the figure
 * @param {number} height - how tall it sits, in the scene's units
 * @returns {{positions: Float32Array, scatter: Float32Array, phases: Float32Array}}
 *   where each point belongs in the figure (measured from the heart), a
 *   direction for it to fly in from, and a number of its own for twinkling
 */
export function buildFigure(count, height) {
  const random = seededRandom(1943);
  const positions = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Which part this point belongs to.
    let pick = random() * TOTAL;
    let part = PARTS[0];
    for (const candidate of PARTS) {
      part = candidate;
      pick -= candidate.share;
      if (pick <= 0) break;
    }

    // Somewhere along the rod, and out from it, near its surface: a shell
    // of points reads as a shape where a filled one reads as a cloud.
    const along = random();
    const angle = random() * Math.PI * 2;
    const u = random() * 2 - 1;
    const ring = Math.sqrt(1 - u * u);
    const out = part.radius * (0.8 + 0.2 * random());

    const dx = Math.cos(angle) * ring;
    const dy = u;
    const dz = Math.sin(angle) * ring;

    positions[i * 3] =
      (part.from[0] + (part.to[0] - part.from[0]) * along + dx * out) * height;
    // The heart, a little above the middle, is the figure's own origin.
    positions[i * 3 + 1] =
      (part.from[1] + (part.to[1] - part.from[1]) * along + dy * out - 0.55) *
      height;
    positions[i * 3 + 2] =
      (part.from[2] + (part.to[2] - part.from[2]) * along + dz * out) * height;

    scatter[i * 3] = dx;
    scatter[i * 3 + 1] = dy;
    scatter[i * 3 + 2] = dz;
    phases[i] = random();
  }

  return { positions, scatter, phases };
}
