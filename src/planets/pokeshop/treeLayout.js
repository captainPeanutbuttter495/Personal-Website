// src/planets/pokeshop/treeLayout.js
// Where every tree stands. Shared by the trees themselves and by the small
// birds, which roost in the ones that stand alone.
import { seededRandom } from "../../shared/seededRandom";
import { trees } from "./sprites/scenery";
import { EDGE, groundAt } from "./terrainShape";
import {
  LONE_TREES,
  RIDGE_BACK,
  TREE_PIXEL,
  TREE_SEED,
  TREE_WALL_ROWS,
  TREE_WALL_START,
} from "./tuning";

const WIDTH = trees.frames[0][0].length * TREE_PIXEL;
const HEIGHT = trees.frames[0].length * TREE_PIXEL;
const GAP = 4.4; // between two trees of a wall

function build() {
  const random = seededRandom(TREE_SEED);
  const list = [];

  function plant(x, z, { pine = random() < 0.3, roost = false } = {}) {
    const size = 0.9 + random() * 0.4;
    list.push({
      x,
      z,
      y: groundAt(x, z),
      width: WIDTH * size,
      height: HEIGHT * size,
      frame: pine ? 1 : 0,
      flip: random() < 0.5 ? 1 : -1,
      roost,
    });
  }

  // A wall of trees down each side of the meadow, rows staggered.
  for (const side of [-1, 1]) {
    for (let row = 0; row < TREE_WALL_ROWS; row++) {
      const x = side * (TREE_WALL_START + row * GAP);
      const stagger = row % 2 ? GAP / 2 : 0;
      for (let z = RIDGE_BACK + 2 + stagger; z < EDGE; z += GAP) {
        plant(x + (random() - 0.5) * 1.6, z + (random() - 0.5) * 1.6);
      }
    }
  }

  // Pines along the top of the rock wall at the back.
  for (let x = -EDGE + 3; x < EDGE; x += 6) {
    plant(x + (random() - 0.5) * 3, RIDGE_BACK - 2 - random() * 7, { pine: true });
  }

  // The ones that stand alone, where the birds roost.
  for (const [x, z] of LONE_TREES) plant(x, z, { roost: true });

  return list;
}

export const TREES = build();
export const ROOSTS = TREES.filter((tree) => tree.roost);
