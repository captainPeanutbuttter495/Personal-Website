// src/planets/pokeshop/RidgeBeasts.jsx
// The three great beasts that walk the ledge at the back of the meadow.
// Each paces to and fro, resting between walks. When the bell's ring of
// light reaches the ridge they stop, turn to it, rear up and call, and their
// lit parts flare.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";

import { between } from "./meadowState";
import { createSheet, walkFrames } from "../../shared/pixelArt";
import { RIDGE_BEASTS } from "./roster";
import {
  SPRITE_GEOMETRY,
  createSpriteMaterial,
  facing,
  noRaycast,
} from "./spriteMaterial";
import { EMOTE, emotes } from "./sprites/scenery";
import {
  BEAST_CALL_TIME,
  BEAST_GLOW,
  BEAST_PIXEL,
  BEAST_RANGE,
  BEAST_REST,
  BEAST_SPEED,
  BELL_SPOT,
  RIDGE_HEIGHT,
  RING_SPEED,
} from "./tuning";

const FRAME = { STAND: 0, STEP: 1, BLINK: 2 };
const STRIDE = 1.4; // world units between two changes of its feet
const SIGN_SIZE = 8 * BEAST_PIXEL * 1.2;

function buildBeasts() {
  const emoteSheet = createSheet(emotes);
  const sheets = [emoteSheet];

  const beasts = RIDGE_BEASTS.map((kind) => {
    const sheet = createSheet({
      frames: walkFrames(kind.sprite),
      palette: kind.sprite.palette,
      lit: kind.sprite.lit,
    });
    sheets.push(sheet);

    return {
      kind,
      material: createSpriteMaterial(sheet, { glow: BEAST_GLOW }),
      emoteMaterial: createSpriteMaterial(emoteSheet),
      width: sheet.width * BEAST_PIXEL,
      height: sheet.height * BEAST_PIXEL,
      x: kind.start,
      heading: Math.random() < 0.5 ? -1 : 1, // which way along the ledge
      flip: 1,
      state: "walk",
      until: 0,
      goal: (Math.random() * 2 - 1) * BEAST_RANGE,
      heard: 0, // which ring of the bell it last answered
      callAt: Infinity,
      lift: 0,
    };
  });

  return { beasts, sheets };
}

/**
 * @param {Object} props.meadow - see meadowState.js
 * @param {boolean} props.still - nothing moves (reduced motion)
 */
export default function RidgeBeasts({ meadow, still = false }) {
  const camera = useThree((state) => state.camera);
  const { beasts, sheets } = useMemo(() => buildBeasts(), []);
  const bodies = useRef([]);
  const signs = useRef([]);

  useEffect(
    () => () => {
      for (const beast of beasts) {
        beast.material.dispose();
        beast.emoteMaterial.dispose();
      }
      for (const sheet of sheets) sheet.texture.dispose();
    },
    [beasts, sheets],
  );

  function update(beast, time, dt) {
    const { kind } = beast;
    let frame = FRAME.STAND;
    let glow = BEAST_GLOW;

    // The bell: it answers when the ring of light has had time to reach it.
    if (meadow.ring.count !== beast.heard) {
      beast.heard = meadow.ring.count;
      const far = Math.hypot(beast.x - BELL_SPOT[0], kind.z - BELL_SPOT[1]);
      beast.callAt = meadow.ring.at + far / RING_SPEED;
    }
    if (time >= beast.callAt) {
      beast.callAt = Infinity;
      beast.state = "call";
      beast.until = time + BEAST_CALL_TIME;
      beast.heading = BELL_SPOT[0] < beast.x ? -1 : 1; // it turns to the bell
    }

    if (beast.state === "walk") {
      const step = BEAST_SPEED * kind.speed * dt;
      const left = beast.goal - beast.x;
      beast.heading = left < 0 ? -1 : 1;
      if (Math.abs(left) <= step) {
        beast.x = beast.goal;
        beast.state = "rest";
        beast.until = time + between(BEAST_REST);
      } else {
        beast.x += beast.heading * step;
        frame = Math.floor(beast.x / STRIDE) % 2 ? FRAME.STEP : FRAME.STAND;
      }
      beast.lift = 0;
    } else if (beast.state === "rest") {
      if (Math.floor(time * 1.3 + kind.z) % 5 === 0) frame = FRAME.BLINK;
      if (time > beast.until) {
        beast.state = "walk";
        // Somewhere well away from where it stands.
        do {
          beast.goal = (Math.random() * 2 - 1) * BEAST_RANGE;
        } while (Math.abs(beast.goal - beast.x) < 8);
      }
    } else {
      // Calling: it rears twice, and its lit parts flare.
      const age = BEAST_CALL_TIME - (beast.until - time);
      const rearing = age < 1.6 ? Math.abs(Math.sin((age / 0.8) * Math.PI)) : 0;
      beast.lift = rearing * 1.1;
      glow = BEAST_GLOW * (1 + 1.6 * Math.max(0, 1 - age / BEAST_CALL_TIME));
      if (time > beast.until) {
        beast.state = "rest";
        beast.until = time + 1;
        beast.lift = 0;
      }
    }

    beast.flip = facing(camera, beast.heading, 0, beast.flip);
    beast.material.uniforms.uGlow.value = glow;
    return frame;
  }

  useFrame((_, delta) => {
    const dt = still ? 0 : Math.min(delta, 0.1);
    const { time } = meadow;

    beasts.forEach((beast, i) => {
      const frame = still ? FRAME.STAND : update(beast, time, dt);
      const body = bodies.current[i];
      const sign = signs.current[i];
      if (!body || !sign) return;

      body.position.set(beast.x, RIDGE_HEIGHT + beast.lift, beast.kind.z);
      beast.material.uniforms.uFrame.value = frame;
      beast.material.uniforms.uFlip.value = beast.flip;

      const calling = beast.state === "call";
      sign.visible = calling;
      if (calling) {
        const age = BEAST_CALL_TIME - (beast.until - time);
        beast.emoteMaterial.uniforms.uFrame.value =
          age < 0.9 ? EMOTE.SURPRISE : EMOTE.TUNE;
        sign.position.set(
          beast.x,
          RIDGE_HEIGHT + beast.lift + beast.height + 0.3,
          beast.kind.z,
        );
      }
    });
  });

  return beasts.map((beast, i) => (
    <group key={beast.kind.name}>
      <mesh
        ref={(mesh) => {
          bodies.current[i] = mesh;
        }}
        geometry={SPRITE_GEOMETRY}
        material={beast.material}
        position={[beast.x, RIDGE_HEIGHT, beast.kind.z]}
        scale={[beast.width, beast.height, 1]}
        frustumCulled={false}
        raycast={noRaycast}
      />
      <mesh
        ref={(mesh) => {
          signs.current[i] = mesh;
        }}
        geometry={SPRITE_GEOMETRY}
        material={beast.emoteMaterial}
        scale={[SIGN_SIZE, SIGN_SIZE, 1]}
        visible={false}
        frustumCulled={false}
        raycast={noRaycast}
      />
    </group>
  ));
}
