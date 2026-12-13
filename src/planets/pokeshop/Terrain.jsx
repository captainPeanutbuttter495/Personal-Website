// src/planets/pokeshop/Terrain.jsx
// The ground: a grid of flat square tiles at stepped heights, with a short
// cliff wherever one tile stands above the next, like the map of a 16-bit
// game given depth. It also shows the light that falls from the shop's
// windows and the ring of light that spreads from the bell. A click on open
// ground throws a berry there.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { shared } from "./spriteMaterial";
import {
  EDGE,
  HALF,
  KIND,
  KINDS,
  isOpenGround,
  tileHeight,
  tileKind,
} from "./terrainShape";
import { createTileAtlas } from "./tiles";
import {
  CLICK_SLOP,
  PIXEL,
  RING_COLOR,
  RING_WIDTH,
  SHOP_LIGHT_COLOR,
  SHOP_LIGHT_REACH,
  SHOP_LIGHT_STRENGTH,
  SHOP_SPOT,
  SHOP_TURN,
  TILE,
} from "./tuning";

// How bright each face is, by which way it is turned.
const TOP = 1;
const FRONT = 0.72; // toward the camera
const SIDE = 0.58;
const BACK = 0.5;

// The four neighbours of a tile: the step to it, the two corners of the
// shared edge (as shares of a tile, in x and z), and the face's brightness.
const NEIGHBOURS = [
  { dx: 0, dz: 1, from: [1, 1], to: [0, 1], shade: FRONT },
  { dx: 0, dz: -1, from: [0, 0], to: [1, 0], shade: BACK },
  { dx: 1, dz: 0, from: [1, 0], to: [1, 1], shade: SIDE },
  { dx: -1, dz: 0, from: [0, 1], to: [0, 0], shade: SIDE },
];

function buildGeometry() {
  const positions = [];
  const uvs = [];
  const kinds = [];
  const shades = [];
  const indices = [];

  function quad(corners, cornerUvs, kind, shade) {
    const first = positions.length / 3;
    for (let i = 0; i < 4; i++) {
      positions.push(...corners[i]);
      uvs.push(...cornerUvs[i]);
      kinds.push(kind);
      shades.push(shade);
    }
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }

  for (let iz = -HALF; iz < HALF; iz++) {
    for (let ix = -HALF; ix < HALF; ix++) {
      const height = tileHeight(ix, iz);
      const kind = tileKind(ix, iz);
      const x0 = ix * TILE;
      const z0 = iz * TILE;
      const x1 = x0 + TILE;
      const z1 = z0 + TILE;

      // The top.
      quad(
        [
          [x0, height, z0],
          [x0, height, z1],
          [x1, height, z1],
          [x1, height, z0],
        ],
        [
          [0, 1],
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        kind,
        TOP,
      );

      // A cliff down to each neighbour that stands lower.
      for (const { dx, dz, from, to, shade } of NEIGHBOURS) {
        const below = tileHeight(ix + dx, iz + dz);
        if (below >= height) continue;

        const ax = x0 + from[0] * TILE;
        const az = z0 + from[1] * TILE;
        const bx = x0 + to[0] * TILE;
        const bz = z0 + to[1] * TILE;
        // 16 pixels to a tile up the face too, counted down from the top so
        // the layers of rock line up along a cliff.
        const drop = (height - below) / TILE;
        quad(
          [
            [ax, height, az],
            [ax, below, az],
            [bx, below, bz],
            [bx, height, bz],
          ],
          [
            [0, 1],
            [0, 1 - drop],
            [1, 1 - drop],
            [1, 1],
          ],
          kind === KIND.BED ? KIND.BED : KIND.ROCK,
          shade,
        );
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("aKind", new THREE.Float32BufferAttribute(kinds, 1));
  geometry.setAttribute("aShade", new THREE.Float32BufferAttribute(shades, 1));
  geometry.setIndex(indices);
  return geometry;
}

const float = (value) => value.toFixed(4);

// Where the light from the shop's windows falls: just in front of its door.
const SHOP_FRONT = (() => {
  const turn = THREE.MathUtils.degToRad(SHOP_TURN);
  return new THREE.Vector2(
    SHOP_SPOT[0] + Math.sin(turn) * 5,
    SHOP_SPOT[1] + Math.cos(turn) * 5,
  );
})();

function buildMaterial(atlas) {
  return new THREE.ShaderMaterial({
    defines: {
      KINDS,
      PIXELS_PER_UNIT: float(1 / PIXEL),
      RING_WIDTH: float(RING_WIDTH),
    },
    uniforms: {
      uAtlas: { value: atlas.texture },
      uAverages: { value: atlas.averages },
      uTint: shared.uTint,
      uRing: shared.uRing,
      uRingColor: { value: new THREE.Color(RING_COLOR) },
      uShop: { value: SHOP_FRONT },
      uShopReach: { value: SHOP_LIGHT_REACH },
      uShopLight: {
        value: new THREE.Color(SHOP_LIGHT_COLOR).multiplyScalar(
          SHOP_LIGHT_STRENGTH,
        ),
      },
    },
    vertexShader: /* glsl */ `
      attribute float aKind, aShade;
      varying vec2 vUv;
      varying float vKind, vShade, vFar;
      varying vec3 vWorld;

      void main() {
        vUv = uv;
        vKind = aKind;
        vShade = aShade;
        vWorld = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFar = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas;
      uniform vec3 uAverages[KINDS];
      uniform vec3 uTint, uRingColor, uShopLight;
      uniform vec4 uRing;
      uniform vec2 uShop;
      uniform float uShopReach;
      varying vec2 vUv;
      varying float vKind, vShade, vFar;
      varying vec3 vWorld;

      void main() {
        int kind = int(vKind + 0.5);
        // The tile's own pixel from the atlas, kept off the tile above and
        // below it.
        vec2 inTile = vec2(fract(vUv.x), clamp(fract(vUv.y), 0.02, 0.98));
        vec3 color = texture2D(uAtlas, vec2(inTile.x, (float(kind) + inTile.y) / float(KINDS))).rgb;
        // Far off, where a tile's pixels are smaller than the screen's, it
        // is drawn in one flat colour so it does not sparkle.
        color = mix(color, uAverages[kind], smoothstep(70.0, 130.0, vFar));

        // Everything below is worked out per pixel of the ground, not per
        // pixel of the screen, so light has hard square edges.
        vec2 pixel = (floor(vWorld.xz * PIXELS_PER_UNIT) + 0.5) / PIXELS_PER_UNIT;

        vec3 light = uTint * vShade;

        // The warm light from the shop's windows, in three steps.
        float pool = 1.0 - distance(pixel, uShop) / uShopReach;
        light += uShopLight * floor(clamp(pool, 0.0, 1.0) * 3.0 + 0.5) / 3.0;

        // The bell's ring of light.
        float fromBell = distance(pixel, uRing.xy);
        float ring = exp(-pow((fromBell - uRing.z) / (RING_WIDTH * 0.5), 2.0)) * uRing.w;
        light += uRingColor * floor(ring * 4.0 + 0.5) / 4.0;

        gl_FragColor = vec4(color * light, 1.0);
      }
    `,
    // The cliffs are seen from either side as the camera swings round.
    side: THREE.DoubleSide,
  });
}

/**
 * @param {Function} props.onThrow - called with { x, z } for a click on open
 *   ground
 */
export default function Terrain({ onThrow }) {
  const geometry = useMemo(() => buildGeometry(), []);
  const atlas = useMemo(() => createTileAtlas(), []);
  const material = useMemo(() => buildMaterial(atlas), [atlas]);
  // The land beyond the tiles, as far as the eye goes.
  const beyond = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: atlas.averages[KIND.UNDERGROWTH]
          .clone()
          .multiply(shared.uTint.value)
          .multiplyScalar(0.8),
      }),
    [atlas],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      beyond.dispose();
      atlas.texture.dispose();
    },
    [geometry, material, beyond, atlas],
  );

  return (
    <>
      <mesh
        geometry={geometry}
        material={material}
        frustumCulled={false}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          if (isOpenGround(e.point.x, e.point.z)) {
            onThrow({ x: e.point.x, z: e.point.z });
          }
        }}
      />
      <mesh
        material={beyond}
        position={[0, -0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[EDGE * 0.98, 700, 4, 1, Math.PI / 4]} />
      </mesh>
    </>
  );
}
