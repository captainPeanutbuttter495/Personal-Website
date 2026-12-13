// src/planets/pokeshop/CardShop.jsx
// The little card shop at the end of the path: plank walls, a pointed roof,
// a sign over the door and lit windows. Its walls are pixel textures painted
// in code, eight pixels to a world unit like the ground. It is scenery: a
// click on it does nothing, and nothing lands on it.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { paintPixels } from "../../shared/pixelArt";
import { createSolidMaterial } from "./solidMaterial";
import { groundAt } from "./terrainShape";
import {
  PIXEL,
  SHOP_ROOF_COLOR,
  SHOP_SIZE,
  SHOP_SPOT,
  SHOP_TURN,
  SHOP_WALL_COLOR,
  SHOP_WINDOW_COLOR,
} from "./tuning";

const [WIDE, TALL, DEEP] = SHOP_SIZE;
const PER_UNIT = 1 / PIXEL;
const ROOF_HEIGHT = 3;
const EAVES = 0.7; // how far the roof overhangs the walls

const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const shade = (colour, by) => colour.map((c) => Math.round(c * by));

// The letters of the sign, three pixels wide and five tall.
const LETTERS = {
  P: ["###", "#.#", "###", "#..", "#.."],
  O: ["###", "#.#", "#.#", "#.#", "###"],
  K: ["#.#", "#.#", "##.", "#.#", "#.#"],
  E: ["###", "#..", "##.", "#..", "###"],
  S: ["###", "#..", "###", "..#", "###"],
  H: ["#.#", "#.#", "###", "#.#", "#.#"],
};
const SIGN = "POKESHOP";

/**
 * One wall, `wide` world units across. `door` adds the door and the sign;
 * `windows` are the left edges of its windows, in pixels.
 */
function paintWall(wide, { door = false, windows = [] } = {}) {
  const width = Math.round(wide * PER_UNIT);
  const height = Math.round(TALL * PER_UNIT);
  const wall = rgb(SHOP_WALL_COLOR);
  const glass = [...rgb(SHOP_WINDOW_COLOR), true];
  const frame = [58, 40, 30];
  const wood = [98, 66, 44];
  const board = [34, 30, 52];
  const lettering = [255, 244, 200, true];

  const doorLeft = Math.round(width / 2) - 6;
  const signLeft = Math.round(width / 2) - 16;

  return paintPixels(width, height, (x, y) => {
    if (door) {
      // The sign: a dark board with the shop's name in lit letters.
      const sx = x - signLeft;
      const sy = y - 4;
      if (sx >= -1 && sx < 33 && sy >= -2 && sy < 7) {
        const letter = LETTERS[SIGN[Math.floor(sx / 4)]];
        const on = sx >= 0 && sy >= 0 && sy < 5 && sx % 4 < 3 && letter?.[sy][sx % 4] === "#";
        return on ? lettering : board;
      }

      // The door, with a small lit pane and a knob.
      const dx = x - doorLeft;
      const dy = y - (height - 22);
      if (dx >= 0 && dx < 12 && dy >= 0) {
        if (dx === 0 || dx === 11 || dy === 0) return frame;
        if (dx >= 3 && dx < 9 && dy >= 3 && dy < 8) return glass;
        if (dx === 9 && dy === 12) return [233, 185, 73];
        return wood;
      }
    }

    // Windows: four lit panes in a dark frame.
    for (const left of windows) {
      const wx = x - left;
      const wy = y - 16;
      if (wx >= 0 && wx < 14 && wy >= 0 && wy < 12) {
        const edge = wx === 0 || wx === 13 || wy === 0 || wy === 11;
        const bar = wx === 6 || wx === 7 || wy === 5 || wy === 6;
        return edge || bar ? frame : glass;
      }
    }

    // Stone along the foot, a dark beam along the top, planks between.
    if (y >= height - 3) return (x + (y % 2) * 3) % 6 === 0 ? [78, 74, 84] : [108, 104, 112];
    if (y < 2) return shade(wall, 0.55);
    if (y % 8 === 1) return shade(wall, 0.7); // the gap between two planks
    if ((x + Math.floor(y / 8) * 11) % 24 === 0) return shade(wall, 0.8); // a plank's end
    return y % 8 === 2 ? shade(wall, 1.08).map((c) => Math.min(c, 255)) : wall;
  });
}

function build() {
  const front = paintWall(WIDE, {
    door: true,
    windows: [8, Math.round(WIDE * PER_UNIT) - 22],
  });
  const side = paintWall(DEEP, { windows: [Math.round((DEEP * PER_UNIT) / 2) - 7] });
  const back = paintWall(WIDE);

  const walls = [
    createSolidMaterial({ map: side }), // +x
    createSolidMaterial({ map: side }), // -x
    createSolidMaterial({ color: SHOP_ROOF_COLOR }), // top, under the roof
    createSolidMaterial({ color: "#3A2A22" }), // bottom
    createSolidMaterial({ map: front }), // +z, the front
    createSolidMaterial({ map: back }), // -z
  ];
  const roof = createSolidMaterial({ color: SHOP_ROOF_COLOR });

  // A four-sided point, turned so its sides lie along the walls.
  const roofShape = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4);

  return { textures: [front, side, back], walls, roof, roofShape };
}

export default function CardShop() {
  const shop = useMemo(() => build(), []);

  useEffect(
    () => () => {
      for (const texture of shop.textures) texture.dispose();
      for (const material of shop.walls) material.dispose();
      shop.roof.dispose();
      shop.roofShape.dispose();
    },
    [shop],
  );

  const ground = groundAt(SHOP_SPOT[0], SHOP_SPOT[1]);

  return (
    <group
      position={[SHOP_SPOT[0], ground, SHOP_SPOT[1]]}
      rotation={[0, THREE.MathUtils.degToRad(SHOP_TURN), 0]}
      onClick={(e) => e.stopPropagation()}
    >
      <mesh position={[0, TALL / 2, 0]} material={shop.walls}>
        <boxGeometry args={[WIDE, TALL, DEEP]} />
      </mesh>
      <mesh
        geometry={shop.roofShape}
        material={shop.roof}
        position={[0, TALL + ROOF_HEIGHT / 2, 0]}
        scale={[WIDE + EAVES * 2, ROOF_HEIGHT, DEEP + EAVES * 2]}
      />
    </group>
  );
}
