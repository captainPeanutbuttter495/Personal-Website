// src/planets/smart-textile/treeLayout.js
// Works out the cherry tree: where every piece of trunk and branch goes, and
// where each petal of the crown sits. No drawing here; SakuraTree.jsx does
// that. Everything comes from TREE_SEED, so the tree is the same on every
// visit.
import * as THREE from "three";

import { seededRandom } from "../../shared/seededRandom";
import { islandHeightAt } from "./islandShape";
import { MOON_DIRECTION } from "./skyDirection";
import {
  BLOSSOM_CLUSTER_RADIUS,
  BLOSSOM_COLORS,
  BLOSSOM_COUNT,
  BLOSSOM_SIZE,
  TREE_BEND,
  TREE_FLATTEN,
  TREE_LEAN,
  TREE_LEVELS,
  TREE_POSITION,
  TREE_SEED,
  TREE_SHRINK,
  TREE_SPREAD,
  TREE_TAPER,
  TREE_TRUNK_LENGTH,
  TREE_TRUNK_RADIUS,
} from "./tuning";

const UP = new THREE.Vector3(0, 1, 0);
const ALONG_X = new THREE.Vector3(1, 0, 0);

/**
 * Grows the trunk and branches. Returns the straight pieces they are made
 * of, and the twigs: the points out in the crown where blossoms gather, each
 * with how far along the wood it is from the foot of the tree.
 */
function growWood(random) {
  const pieces = [];
  const twigs = [];
  let longest = 0;

  function grow(start, direction, length, radius, level, travelled) {
    // A branch is a few short pieces, each turned a little, so it bends.
    const count = level === 0 ? 3 : 2;
    const heading = direction.clone();
    let from = start;

    for (let i = 0; i < count; i++) {
      heading.x += (random() - 0.5) * TREE_BEND;
      heading.y += (random() - 0.5) * TREE_BEND * 0.5;
      heading.z += (random() - 0.5) * TREE_BEND;
      heading.normalize();

      const to = from.clone().addScaledVector(heading, length / count);
      const thin = (step) => radius * (1 - (step / count) * (1 - TREE_TAPER));
      pieces.push({ from, to, radiusFrom: thin(i), radiusTo: thin(i + 1) });

      travelled += length / count;
      if (level >= TREE_LEVELS - 2) twigs.push({ position: to, travelled });
      from = to;
    }

    if (level === TREE_LEVELS) {
      longest = Math.max(longest, travelled);
      return;
    }

    // Two directions square to the branch, to place the forks round it.
    const side = new THREE.Vector3()
      .crossVectors(heading, Math.abs(heading.y) > 0.9 ? ALONG_X : UP)
      .normalize();
    const other = new THREE.Vector3().crossVectors(heading, side);

    const forks = level === 0 || random() < 0.3 ? 3 : 2;
    const firstAround = random() * Math.PI * 2;

    for (let fork = 0; fork < forks; fork++) {
      const around =
        firstAround + (fork / forks) * Math.PI * 2 + (random() - 0.5) * 0.8;
      const spread =
        THREE.MathUtils.degToRad(TREE_SPREAD) * (0.7 + random() * 0.6);

      const child = heading
        .clone()
        .multiplyScalar(Math.cos(spread))
        .addScaledVector(side, Math.sin(spread) * Math.cos(around))
        .addScaledVector(other, Math.sin(spread) * Math.sin(around));
      // The farther out, the more a branch reaches sideways rather than up.
      child.y *= 1 - TREE_FLATTEN * ((level + 1) / TREE_LEVELS);
      child.y = Math.max(child.y, -0.12);
      child.normalize();

      grow(
        from,
        child,
        length * TREE_SHRINK * (0.85 + random() * 0.3),
        radius * TREE_TAPER * 0.85,
        level + 1,
        travelled,
      );
    }
  }

  const [x, z] = TREE_POSITION;
  // The foot is sunk a little, so the trunk does not hover on the slope.
  const foot = new THREE.Vector3(x, islandHeightAt(x, z) - 0.3, z);
  const lean = new THREE.Vector3(TREE_LEAN[0], 1, TREE_LEAN[1]).normalize();
  grow(foot, lean, TREE_TRUNK_LENGTH, TREE_TRUNK_RADIUS, 0, 0);

  return { pieces, twigs, longest };
}

/**
 * Scatters the crown's petals round the twigs. Returns one buffer per
 * instanced attribute of the crown (see SakuraTree.jsx).
 */
function scatterBlossoms(random, twigs, longest, crown) {
  // The nearest twig to the foot counts as 0 and the farthest tip as 1.
  const nearest = twigs.reduce(
    (least, twig) => Math.min(least, twig.travelled),
    longest,
  );

  const centres = new Float32Array(BLOSSOM_COUNT * 3);
  const seeds = new Float32Array(BLOSSOM_COUNT * 4);
  const tints = new Float32Array(BLOSSOM_COUNT * 3);
  // How far out along the wood (0 to 1), how brightly lit, and how large.
  const info = new Float32Array(BLOSSOM_COUNT * 3);

  const palette = BLOSSOM_COLORS.map((color) => new THREE.Color(color));
  const offset = new THREE.Vector3();
  const bottom = crown.centre.y - crown.size.y / 2;

  for (let i = 0; i < BLOSSOM_COUNT; i++) {
    const twig = twigs[Math.floor(random() * twigs.length)];

    // Anywhere in a ball round the twig, a little flattened.
    do {
      offset.set(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1);
    } while (offset.lengthSq() > 1);
    offset.multiplyScalar(BLOSSOM_CLUSTER_RADIUS);
    offset.y *= 0.75;

    const y = twig.position.y + offset.y;
    centres[i * 3] = twig.position.x + offset.x;
    centres[i * 3 + 1] = y;
    centres[i * 3 + 2] = twig.position.z + offset.z;

    seeds[i * 4] = random();
    seeds[i * 4 + 1] = random();
    seeds[i * 4 + 2] = random();
    seeds[i * 4 + 3] = random();

    const tint = palette[Math.floor(random() * palette.length)];
    tints[i * 3] = tint.r;
    tints[i * 3 + 1] = tint.g;
    tints[i * 3 + 2] = tint.b;

    // Petals on the top of a cluster and on the side toward the moon catch
    // the light; the underside of the crown is in its own shade.
    offset.normalize();
    const lit = 0.62 + 0.28 * offset.y + 0.22 * offset.dot(MOON_DIRECTION);
    const height = THREE.MathUtils.clamp((y - bottom) / crown.size.y, 0, 1);

    info[i * 3] = (twig.travelled - nearest) / (longest - nearest);
    info[i * 3 + 1] =
      THREE.MathUtils.clamp(lit, 0.35, 1.1) * (0.78 + 0.22 * height);
    info[i * 3 + 2] = BLOSSOM_SIZE * (0.7 + random() * 0.6);
  }

  return { centres, seeds, tints, info };
}

/**
 * @returns {{
 *   pieces: Array,           trunk and branches, as straight pieces
 *   twigs: Array,            where blossoms gather; gusts throw petals from them
 *   blossoms: Object,        buffers for the crown's petals
 *   crown: { centre: THREE.Vector3, size: THREE.Vector3 }  the box round the crown
 * }}
 */
export function buildTreeLayout() {
  const random = seededRandom(TREE_SEED);
  const { pieces, twigs, longest } = growWood(random);

  const box = new THREE.Box3();
  for (const twig of twigs) box.expandByPoint(twig.position);
  box.expandByScalar(BLOSSOM_CLUSTER_RADIUS * 0.8);
  const crown = {
    centre: box.getCenter(new THREE.Vector3()),
    size: box.getSize(new THREE.Vector3()),
  };

  const blossoms = scatterBlossoms(random, twigs, longest, crown);
  return { pieces, twigs, blossoms, crown };
}
