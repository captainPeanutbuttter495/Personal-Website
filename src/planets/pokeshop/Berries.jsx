// src/planets/pokeshop/Berries.jsx
// The berries thrown onto the ground. Each flies in over the meadow from a
// different side to the last, lands with a small bounce, and shrinks as it
// is eaten. The throwing is in throwBerry.js and the creatures see to the
// eating (GrassCreatures.jsx).
//
// A berry in meadow.berries is:
//   x, y, z   - where it lands
//   fromX, fromZ - where it was thrown from
//   at, landAt - when it was thrown and when it lands, on the meadow's clock
//   left      - how much of it there still is, 1 to 0
//   eaters    - how many creatures have come for it
//   called    - whether the creatures have been told of it
//   gone      - eaten up, or left too long
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";

import { createSheet } from "../../shared/pixelArt";
import {
  SPRITE_GEOMETRY,
  createSpriteMaterial,
  noRaycast,
} from "./spriteMaterial";
import { berry as berryArt } from "./sprites/scenery";
import {
  BERRY_ARC,
  BERRY_FLIGHT,
  BERRY_LIFE,
  BERRY_LIMIT,
  BERRY_SIZE,
} from "./tuning";

const VANISH_TIME = 0.25; // seconds a finished berry takes to shrink away

/**
 * @param {Object} props.meadow - see meadowState.js
 */
export default function Berries({ meadow }) {
  const sheet = useMemo(() => createSheet(berryArt), []);
  const material = useMemo(() => createSpriteMaterial(sheet), [sheet]);
  const sprites = useRef([]);
  // One more than the limit: a berry on its way out overlaps the new one.
  const slots = BERRY_LIMIT + 2;

  useEffect(
    () => () => {
      material.dispose();
      sheet.texture.dispose();
    },
    [material, sheet],
  );

  useFrame(() => {
    const { time, berries } = meadow;

    for (let i = berries.length - 1; i >= 0; i--) {
      const berry = berries[i];
      if (!berry.gone && berry.eaters === 0 && time - berry.at > BERRY_LIFE) {
        berry.gone = true;
      }
      if (berry.gone && berry.goneAt === null) berry.goneAt = time;
      if (berry.gone && time - berry.goneAt > VANISH_TIME) berries.splice(i, 1);
    }

    for (let i = 0; i < slots; i++) {
      const sprite = sprites.current[i];
      if (!sprite) continue;
      const berry = berries[i];
      sprite.visible = Boolean(berry);
      if (!berry) continue;

      const flight = Math.min((time - berry.at) / BERRY_FLIGHT, 1);
      let height = BERRY_ARC * 4 * flight * (1 - flight);
      if (flight >= 1) {
        if (!berry.landed) {
          berry.landed = true;
          // The grass shakes where it lands, and the fireflies part.
          meadow.shake(berry.x, berry.z, 0.45);
          meadow.push.x = berry.x;
          meadow.push.z = berry.z;
          meadow.push.at = time;
        }
        // One small bounce.
        const since = time - berry.landAt;
        height = since < 0.3 ? Math.sin((since / 0.3) * Math.PI) * 0.5 : 0;
      }

      let size = BERRY_SIZE * (0.45 + 0.55 * Math.max(berry.left, 0));
      if (berry.gone) {
        size *= Math.max(0, 1 - (time - berry.goneAt) / VANISH_TIME);
      }

      sprite.position.set(
        berry.fromX + (berry.x - berry.fromX) * flight,
        berry.y + height,
        berry.fromZ + (berry.z - berry.fromZ) * flight,
      );
      sprite.scale.set(size, size, 1);
    }
  });

  return Array.from({ length: slots }, (_, i) => (
    <mesh
      key={i}
      ref={(mesh) => {
        sprites.current[i] = mesh;
      }}
      geometry={SPRITE_GEOMETRY}
      material={material}
      visible={false}
      frustumCulled={false}
      raycast={noRaycast}
    />
  ));
}
