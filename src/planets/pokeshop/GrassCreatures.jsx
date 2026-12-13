// src/planets/pokeshop/GrassCreatures.jsx
// The small creatures that live in the tall grass. Left alone they creep
// about unseen, the grass shaking over them, and now and then bob up for a
// look. A click on the grass makes one jump out, stare, and bolt for another
// patch; a berry on the ground brings the nearest ones out to eat.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import Hint from "./Hint";
import { angleBetween, between, turnedFrom } from "./meadowState";
import { createSheet, walkFrames } from "../../shared/pixelArt";
import { GRASS_CREATURES } from "./roster";
import {
  SPRITE_GEOMETRY,
  createSpriteMaterial,
  facing,
  noRaycast,
} from "./spriteMaterial";
import { EMOTE, emotes } from "./sprites/scenery";
import {
  KIND,
  OBSTACLES,
  groundAt,
  isOpenGround,
  kindAt,
  spotInPatch,
} from "./terrainShape";
import {
  BERRY_EATERS,
  BERRY_EAT_TIME,
  BIRD_SCARE_RADIUS,
  DART_MIN_TURN,
  DART_RUSTLE,
  DART_SPEED,
  FRAME_RATE,
  GRASS_PATCHES,
  HOP_LENGTH,
  LOOK_TIME,
  LURK_RUSTLE,
  LURK_SPEED,
  LURK_TIME,
  NAME_TIME,
  PEEK_HOP,
  PEEK_TIME,
  PIXEL,
  POP_HEIGHT,
  POP_TIME,
  WALK_SPEED,
} from "./tuning";

const FRAME = { STAND: 0, STEP: 1, BLINK: 2 };
const HOVER = 1.5; // how high a flying one keeps over the ground
const EMOTE_SIZE = 8 * PIXEL * 1.5;
const LOST_AFTER = 14; // seconds on the way somewhere before one gives up
const MIN_TURN = THREE.MathUtils.degToRad(DART_MIN_TURN);

function buildCast() {
  const emoteSheet = createSheet(emotes);
  const sheets = [emoteSheet];
  const cast = [];

  for (const species of GRASS_CREATURES) {
    const { sprite } = species;
    const sheet = createSheet({
      frames: sprite.frames ?? walkFrames(sprite),
      palette: sprite.palette,
      lit: sprite.lit,
    });
    sheets.push(sheet);

    for (let n = 0; n < species.count; n++) {
      // Spread over the patches, so no two start in the same one.
      const home = (cast.length * 3) % GRASS_PATCHES.length;
      const [x, z] = spotInPatch(home);
      const [tx, tz] = spotInPatch(home);
      cast.push({
        species,
        material: createSpriteMaterial(sheet),
        emoteMaterial: createSpriteMaterial(emoteSheet),
        width: sheet.width * PIXEL,
        height: sheet.height * PIXEL,
        home,
        x,
        z,
        y: groundAt(x, z),
        tx,
        tz,
        dx: -1, // the way it last moved
        dz: 0,
        flip: 1,
        state: "lurk",
        since: 0,
        until: Math.random() * LURK_TIME[1],
        sink: 1, // 1 = down out of sight, 0 = standing on the ground
        lift: 0, // how far off the ground, in a hop
        walked: 0, // how far it has gone on this run
        emote: EMOTE.SURPRISE,
        emoteUntil: -Infinity,
        berry: null,
      });
    }
  }

  return { cast, sheets };
}

/**
 * Moves a creature toward where it is going, round whatever is in the way.
 * Returns whether it has arrived.
 */
function advance(creature, distance) {
  let dx = creature.tx - creature.x;
  let dz = creature.tz - creature.z;
  const left = Math.hypot(dx, dz);
  if (left <= distance) {
    creature.x = creature.tx;
    creature.z = creature.tz;
    return true;
  }
  dx /= left;
  dz /= left;

  for (const [ox, oz, radius] of OBSTACLES) {
    const nx = creature.x + dx * distance - ox;
    const nz = creature.z + dz * distance - oz;
    const from = Math.hypot(nx, nz);
    if (from >= radius) continue;
    // Along its edge, whichever way is nearer where it is going, and a
    // little outward.
    let tx = -nz / from;
    let tz = nx / from;
    if (tx * dx + tz * dz < 0) {
      tx = -tx;
      tz = -tz;
    }
    dx = tx + (nx / from) * 0.35;
    dz = tz + (nz / from) * 0.35;
    const length = Math.hypot(dx, dz);
    dx /= length;
    dz /= length;
  }

  creature.x += dx * distance;
  creature.z += dz * distance;
  creature.dx = dx;
  creature.dz = dz;
  return false;
}

const isHidden = (creature) =>
  creature.state === "lurk" || creature.state === "peek";

/**
 * @param {Object} props.meadow - see meadowState.js
 * @param {boolean} props.still - nothing moves (reduced motion)
 */
export default function GrassCreatures({ meadow, still = false }) {
  const camera = useThree((state) => state.camera);
  const { cast, sheets } = useMemo(() => buildCast(), []);
  const bodies = useRef([]);
  const signs = useRef([]);
  // The name shown over the one that last jumped out.
  const [named, setNamed] = useState(null);

  useEffect(
    () => () => {
      for (const creature of cast) {
        creature.material.dispose();
        creature.emoteMaterial.dispose();
      }
      for (const sheet of sheets) sheet.texture.dispose();
    },
    [cast, sheets],
  );

  useEffect(() => {
    if (!named) return undefined;
    const timer = setTimeout(() => setNamed(null), NAME_TIME * 1000);
    return () => clearTimeout(timer);
  }, [named]);

  function goHome(creature, time) {
    [creature.tx, creature.tz] = spotInPatch(creature.home);
    creature.berry = null;
    creature.state = "return";
    creature.since = time;
    creature.walked = 0;
  }

  function hide(creature, time) {
    creature.state = "lurk";
    creature.since = time;
    creature.until = time + between(LURK_TIME);
    creature.lift = 0;
    [creature.tx, creature.tz] = spotInPatch(creature.home);
  }

  function sendTo(creature, berry, time) {
    // Each comes to its own side of the berry.
    const angle = berry.eaters * 2.3 + Math.random();
    berry.eaters += 1;
    const tx = berry.x + Math.cos(angle) * 1.3;
    const tz = berry.z + Math.sin(angle) * 1.3;
    const open = isOpenGround(tx, tz);
    creature.tx = open ? tx : berry.x;
    creature.tz = open ? tz : berry.z;
    creature.berry = berry;
    creature.state = "approach";
    creature.since = time;
    creature.walked = 0;
  }

  /** One jumps out of the grass where it was clicked. */
  function flush(click, time) {
    meadow.shake(click.x, click.z, 0.75);
    meadow.frighten(click.x, click.z, BIRD_SCARE_RADIUS);

    const hidden = cast.filter(isHidden);
    if (hidden.length === 0) return;

    // By rarity, and those whose patch this is before the rest.
    const weights = hidden.map(
      (creature) =>
        creature.species.rarity * (creature.home === click.patch ? 3 : 1),
    );
    let roll = Math.random() * weights.reduce((sum, weight) => sum + weight, 0);
    let chosen = hidden[hidden.length - 1];
    for (let i = 0; i < hidden.length; i++) {
      roll -= weights[i];
      if (roll <= 0) {
        chosen = hidden[i];
        break;
      }
    }

    chosen.x = click.x;
    chosen.z = click.z;
    chosen.y = groundAt(click.x, click.z);
    chosen.sink = 1;
    chosen.state = "pop";
    chosen.since = time;
    chosen.emote = EMOTE.SURPRISE;
    chosen.emoteUntil = time + POP_TIME + LOOK_TIME;
    setNamed({
      name: chosen.species.name,
      position: [chosen.x, chosen.y + chosen.height + 2.6, chosen.z],
      key: time,
    });
  }

  /** It bolts for another patch, never the way the last one went. */
  function bolt(creature, time) {
    const wanted = turnedFrom(meadow.lastDart, MIN_TURN);
    let best = creature.home;
    let bestScore = Infinity;

    GRASS_PATCHES.forEach((patch, index) => {
      const dx = patch.x - creature.x;
      const dz = patch.z - creature.z;
      if (Math.hypot(dx, dz) < 7) return; // the patch it is in
      const bearing = Math.atan2(dz, dx);
      // Nearest the wanted direction; a patch back the way the last one
      // went counts as far off.
      let score = Math.abs(angleBetween(bearing, wanted));
      if (Math.abs(angleBetween(bearing, meadow.lastDart)) < MIN_TURN) score += 10;
      if (score < bestScore) {
        bestScore = score;
        best = index;
      }
    });

    creature.home = best;
    [creature.tx, creature.tz] = spotInPatch(best);
    meadow.lastDart = Math.atan2(creature.tz - creature.z, creature.tx - creature.x);
    creature.state = "dart";
    creature.since = time;
    creature.walked = 0;
  }

  function update(creature, time, dt) {
    const { species } = creature;
    const speed = species.speed;
    let frame = FRAME.STAND;

    switch (creature.state) {
      case "lurk": {
        creature.sink = Math.min(1, creature.sink + dt * 4);
        creature.lift = 0;
        if (advance(creature, LURK_SPEED * speed * dt)) {
          [creature.tx, creature.tz] = spotInPatch(creature.home);
        }
        meadow.rustle(creature.x, creature.z, LURK_RUSTLE);

        if (time > creature.until) {
          // A berry nobody has come for, or a look round.
          const stray = meadow.berries.find(
            (berry) => !berry.gone && berry.called && berry.eaters === 0,
          );
          if (stray) {
            sendTo(creature, stray, time);
          } else {
            creature.state = "peek";
            creature.since = time;
            creature.until = time + between(PEEK_TIME);
          }
        }
        break;
      }

      case "peek": {
        creature.sink = Math.max(0, creature.sink - dt * 8);
        const age = time - creature.since;
        creature.lift = species.flying
          ? HOVER + Math.sin(age * 3) * 0.2
          : Math.abs(Math.sin(age * Math.PI * 1.4)) * PEEK_HOP;
        meadow.rustle(creature.x, creature.z, LURK_RUSTLE * 0.7);
        if (Math.floor(age * 2.5) % 4 === 3) frame = FRAME.BLINK;
        if (time > creature.until) hide(creature, time);
        break;
      }

      case "pop": {
        creature.sink = Math.max(0, creature.sink - dt * 12);
        const age = time - creature.since;
        const jump = Math.min(age / POP_TIME, 1);
        creature.lift = species.flying
          ? HOVER
          : POP_HEIGHT * 4 * jump * (1 - jump);
        // It blinks at you once it has landed.
        if (age > POP_TIME && Math.floor(age * 6) % 3 === 0) frame = FRAME.BLINK;
        if (age > POP_TIME + LOOK_TIME) bolt(creature, time);
        break;
      }

      case "dart":
      case "approach":
      case "return": {
        creature.sink = Math.max(0, creature.sink - dt * 12);
        const pace = (creature.state === "dart" ? DART_SPEED : WALK_SPEED) * speed;
        const arrived = advance(creature, pace * dt);
        creature.walked += pace * dt;
        const hop = (creature.walked / HOP_LENGTH) % 1;
        creature.lift = species.flying
          ? HOVER + Math.sin(time * 5) * 0.25
          : Math.sin(hop * Math.PI) * species.hop;
        frame = hop > 0.5 ? FRAME.STEP : FRAME.STAND;
        if (kindAt(creature.x, creature.z) === KIND.UNDERGROWTH) {
          meadow.rustle(creature.x, creature.z, DART_RUSTLE);
        }

        if (creature.state === "approach" && creature.berry.gone) {
          goHome(creature, time);
        } else if (arrived) {
          if (creature.state === "approach") {
            creature.state = "eat";
            creature.since = time;
            creature.emote = EMOTE.TUNE;
            creature.emoteUntil = time + 1.6;
          } else {
            hide(creature, time);
          }
        } else if (time - creature.since > LOST_AFTER) {
          // Something was in the way for too long: it slips back unseen.
          [creature.x, creature.z] = spotInPatch(creature.home);
          creature.sink = 1;
          if (creature.berry) creature.berry.eaters -= 1;
          creature.berry = null;
          hide(creature, time);
        }
        break;
      }

      case "eat": {
        const { berry } = creature;
        const nibble = Math.floor(time * FRAME_RATE) % 2;
        creature.lift = species.flying ? HOVER * 0.4 : nibble * PIXEL;
        frame = nibble ? FRAME.BLINK : FRAME.STAND;
        // It faces the berry.
        creature.dx = berry.x - creature.x || creature.dx;
        creature.dz = berry.z - creature.z || creature.dz;
        if (time >= berry.landAt) berry.left -= dt / (BERRY_EAT_TIME * 2);
        if (berry.left <= 0) berry.gone = true;
        if (berry.gone) goHome(creature, time);
        break;
      }
    }

    // A flying one beats its wings whatever else it is doing.
    if (species.flying) frame = Math.floor(time * FRAME_RATE * 1.5) % 2;

    const ground = groundAt(creature.x, creature.z);
    creature.y += (ground - creature.y) * Math.min(1, dt * 14);
    creature.flip = facing(camera, creature.dx, creature.dz, creature.flip);
    return frame;
  }

  useFrame((_, delta) => {
    const dt = still ? 0 : Math.min(delta, 0.1);
    const { time } = meadow;

    if (!still) {
      for (const click of meadow.clicks.splice(0)) flush(click, time);

      // A new berry calls the nearest creatures that are free to come.
      for (const berry of meadow.berries) {
        if (berry.called) continue;
        berry.called = true;
        const wanted = Math.round(between(BERRY_EATERS));
        cast
          .filter(isHidden)
          .sort(
            (a, b) =>
              Math.hypot(a.x - berry.x, a.z - berry.z) -
              Math.hypot(b.x - berry.x, b.z - berry.z),
          )
          .slice(0, wanted)
          .forEach((creature) => sendTo(creature, berry, time));
      }
    }

    cast.forEach((creature, i) => {
      const frame = still ? FRAME.STAND : update(creature, time, dt);
      const body = bodies.current[i];
      const sign = signs.current[i];
      if (!body || !sign) return;

      const foot = creature.y - creature.sink * creature.height * 1.05 + creature.lift;
      body.visible = creature.sink < 0.98;
      body.position.set(creature.x, foot, creature.z);
      creature.material.uniforms.uFrame.value = frame;
      creature.material.uniforms.uFlip.value = creature.flip;

      sign.visible = body.visible && time < creature.emoteUntil;
      sign.position.set(creature.x, foot + creature.height + 0.15, creature.z);
      creature.emoteMaterial.uniforms.uFrame.value = creature.emote;
    });
  });

  return (
    <>
      {cast.map((creature, i) => (
        <group key={i}>
          <mesh
            ref={(mesh) => {
              bodies.current[i] = mesh;
            }}
            geometry={SPRITE_GEOMETRY}
            material={creature.material}
            scale={[creature.width, creature.height, 1]}
            visible={false}
            frustumCulled={false}
            raycast={noRaycast}
          />
          <mesh
            ref={(mesh) => {
              signs.current[i] = mesh;
            }}
            geometry={SPRITE_GEOMETRY}
            material={creature.emoteMaterial}
            scale={[EMOTE_SIZE, EMOTE_SIZE, 1]}
            visible={false}
            frustumCulled={false}
            raycast={noRaycast}
          />
        </group>
      ))}
      {named && (
        <Hint key={named.key} position={named.position} size={1}>
          {named.name}
        </Hint>
      )}
    </>
  );
}
