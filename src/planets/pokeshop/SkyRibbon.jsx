// src/planets/pokeshop/SkyRibbon.jsx
// Skyloom, the long creature of the sky. Every so often it crosses far off
// and high up, from one side to the other. When the bell is rung it comes
// down, loops low over the meadow on a path made afresh each time, and
// climbs away.
//
// It is drawn as a chain of sprites, like the long bosses of 16-bit games:
// its head goes along a curve, leaving a trail of the places it has been,
// and each piece of its body sits a little farther back along that trail.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { between, turnedFrom } from "./meadowState";
import { createSheet } from "../../shared/pixelArt";
import {
  createInstancedQuad,
  createSpriteMaterial,
  facing,
  noRaycast,
} from "./spriteMaterial";
import { SKYLOOM_FRAME, skyloom } from "./sprites/skyloom";
import {
  RIBBON_CRUISE_HEIGHT,
  RIBBON_CRUISE_SPEED,
  RIBBON_FIRST,
  RIBBON_GAP,
  RIBBON_GLOW,
  RIBBON_LOOP_HEIGHT,
  RIBBON_LOOP_RADIUS,
  RIBBON_PIXEL,
  RIBBON_SEGMENTS,
  RIBBON_SPACING,
  RIBBON_VISIT_SPEED,
  RIBBON_WAVE,
} from "./tuning";

const SIZE = 16 * RIBBON_PIXEL;
const TRAIL_STEP = 0.45; // world units between two remembered places
const TRAIL_LENGTH =
  Math.ceil((RIBBON_SEGMENTS * RIBBON_SPACING) / TRAIL_STEP) + 4;
const BODY_LENGTH = RIBBON_SEGMENTS * RIBBON_SPACING;
const GROW_TIME = 2.5; // seconds it takes to come into sight, and to go
const FAR = 190; // how far off to the side a crossing starts and ends

const curveThrough = (points) =>
  new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);

/** A crossing of the far sky, from one side to the other. */
function crossing() {
  const side = Math.random() < 0.5 ? -1 : 1;
  const points = [];
  for (let i = 0; i <= 5; i++) {
    points.push(
      new THREE.Vector3(
        side * FAR * (1 - (i / 5) * 2),
        between(RIBBON_CRUISE_HEIGHT),
        -85 - Math.random() * 40,
      ),
    );
  }
  return curveThrough(points);
}

/**
 * A visit to the meadow: down from the sky, round a loop over the grass and
 * away. `from` and `heading` carry it on from where it already is, if it is
 * in the sky; otherwise it comes in from `bearing`.
 */
function visit(bearing, from, heading) {
  const points = [];

  if (from) {
    points.push(from.clone(), from.clone().addScaledVector(heading, 22));
  } else {
    points.push(
      new THREE.Vector3(Math.cos(bearing) * 170, 95, -40 + Math.sin(bearing) * 120),
      new THREE.Vector3(Math.cos(bearing) * 80, 55, -20 + Math.sin(bearing) * 60),
    );
  }

  // The loop: somewhere over the meadow, either way round, a turn and a
  // bit, rising and dipping as it goes.
  const cx = (Math.random() - 0.5) * 34;
  const cz = -6 + Math.random() * 20;
  const radius = between(RIBBON_LOOP_RADIUS);
  const height = between(RIBBON_LOOP_HEIGHT);
  const way = Math.random() < 0.5 ? -1 : 1;
  const start = Math.atan2(points[1].z - cz, points[1].x - cx);
  const turns = 1.15 + Math.random() * 0.5;
  const steps = Math.ceil(turns * 8);

  for (let i = 0; i <= steps; i++) {
    const angle = start + way * (i / steps) * turns * Math.PI * 2;
    points.push(
      new THREE.Vector3(
        cx + Math.cos(angle) * radius,
        height + Math.sin(i * 1.3) * 2.5,
        cz + Math.sin(angle) * radius * 0.75,
      ),
    );
  }

  // Away, climbing, along the way it left the loop.
  const last = points[points.length - 1];
  const before = points[points.length - 2];
  const out = last.clone().sub(before).setY(0).normalize();
  points.push(
    last.clone().addScaledVector(out, 45).setY(height + 26),
    last.clone().addScaledVector(out, 130).setY(95),
    last.clone().addScaledVector(out, 230).setY(150),
  );

  return curveThrough(points);
}

function build() {
  const sheet = createSheet(skyloom);
  const material = createSpriteMaterial(sheet, { glow: RIBBON_GLOW });
  const { geometry, looks } = createInstancedQuad(RIBBON_SEGMENTS);
  const mesh = new THREE.InstancedMesh(geometry, material, RIBBON_SEGMENTS);
  mesh.frustumCulled = false;
  mesh.raycast = noRaycast;
  mesh.visible = false;

  return {
    sheet,
    material,
    mesh,
    looks,
    state: "away", // or "cruise", or "visit"
    until: RIBBON_FIRST,
    curve: null,
    length: 0,
    gone: 0, // how far along the curve its head is
    began: 0, // when this flight began
    head: new THREE.Vector3(),
    heading: new THREE.Vector3(1, 0, 0),
    trail: Array.from({ length: TRAIL_LENGTH }, () => new THREE.Vector3()),
    flips: new Float32Array(RIBBON_SEGMENTS).fill(1),
    heard: 0, // the last ring of the bell it answered
    lastBearing: Math.random() * Math.PI * 2,
  };
}

// Scratch values.
const matrix = new THREE.Matrix4();
const along = new THREE.Vector3();

/**
 * @param {Object} props.meadow - see meadowState.js
 * @param {boolean} props.still - it stays away (reduced motion)
 */
export default function SkyRibbon({ meadow, still = false }) {
  const camera = useThree((state) => state.camera);
  const ribbon = useMemo(() => build(), []);

  useEffect(
    () => () => {
      ribbon.mesh.geometry.dispose();
      ribbon.material.dispose();
      ribbon.sheet.texture.dispose();
    },
    [ribbon],
  );

  function set(state, curve, time, fresh) {
    ribbon.state = state;
    ribbon.curve = curve;
    ribbon.length = curve.getLength();
    ribbon.gone = 0;
    if (fresh) {
      // It starts off out of sight, all in one place.
      ribbon.began = time;
      curve.getPointAt(0, ribbon.head);
      for (const place of ribbon.trail) place.copy(ribbon.head);
    }
  }

  useFrame((_, delta) => {
    if (still) return;
    const dt = Math.min(delta, 0.1);
    const { time } = meadow;

    // The bell brings it down, from wherever it is.
    if (meadow.ring.count !== ribbon.heard) {
      ribbon.heard = meadow.ring.count;
      if (ribbon.state === "away") {
        ribbon.lastBearing = turnedFrom(ribbon.lastBearing, Math.PI / 3);
        set("visit", visit(ribbon.lastBearing), time, true);
      } else {
        set("visit", visit(0, ribbon.head, ribbon.heading), time, false);
      }
    }

    if (ribbon.state === "away") {
      ribbon.mesh.visible = false;
      if (time > ribbon.until) set("cruise", crossing(), time, true);
      return;
    }

    // Its head goes on along the curve.
    const speed = ribbon.state === "visit" ? RIBBON_VISIT_SPEED : RIBBON_CRUISE_SPEED;
    ribbon.gone += speed * dt;
    const done = ribbon.gone / ribbon.length;
    ribbon.curve.getPointAt(Math.min(done, 1), along);
    if (done > 1) {
      // Past the end, it keeps straight on until its tail is through too.
      along.addScaledVector(ribbon.heading, ribbon.gone - ribbon.length);
    } else if (along.distanceToSquared(ribbon.head) > 1e-6) {
      ribbon.heading.copy(along).sub(ribbon.head).normalize();
    }
    ribbon.head.copy(along);

    // The trail takes a new place each time the head has gone a step on.
    const { trail } = ribbon;
    while (trail[0].distanceTo(ribbon.head) >= TRAIL_STEP) {
      const oldest = trail.pop();
      along.copy(ribbon.head).sub(trail[0]).setLength(TRAIL_STEP);
      oldest.copy(trail[0]).add(along);
      trail.unshift(oldest);
    }

    const leaving = ribbon.gone - ribbon.length - BODY_LENGTH;
    if (leaving > 0) {
      ribbon.state = "away";
      ribbon.until = time + between(RIBBON_GAP);
      ribbon.mesh.visible = false;
      return;
    }

    // It grows into sight as it comes and shrinks away as it goes.
    const coming = Math.min((time - ribbon.began) / GROW_TIME, 1);
    const going = Math.min(-leaving / (speed * GROW_TIME), 1);
    const grown = Math.min(coming, going);

    for (let i = 0; i < RIBBON_SEGMENTS; i++) {
      const at = Math.min(
        Math.round((i * RIBBON_SPACING) / TRAIL_STEP),
        TRAIL_LENGTH - 1,
      );
      const place = trail[at];
      // Which way this piece is heading, from the trail either side of it.
      const ahead = trail[Math.max(at - 3, 0)];
      const behind = trail[Math.min(at + 3, TRAIL_LENGTH - 1)];
      ribbon.flips[i] = facing(
        camera,
        ahead.x - behind.x,
        ahead.z - behind.z,
        ribbon.flips[i],
      );

      const frame =
        i === 0
          ? SKYLOOM_FRAME.HEAD
          : i === RIBBON_SEGMENTS - 1
            ? SKYLOOM_FRAME.TAIL
            : i % 3 === 1
              ? SKYLOOM_FRAME.FINS
              : SKYLOOM_FRAME.BODY;

      // Its body ripples, the ripple running down it from the head. The
      // sprite stands on its foot, so it is set down by half its height.
      const ripple = Math.sin(time * 2.6 - i * 0.55) * RIBBON_WAVE;
      const size = SIZE * grown;
      matrix.makeScale(size, size, 1);
      matrix.setPosition(place.x, place.y + ripple - size / 2, place.z);
      ribbon.mesh.setMatrixAt(i, matrix);
      ribbon.looks.setXYZW(i, frame, ribbon.flips[i], 0, 0);
    }

    ribbon.mesh.visible = true;
    ribbon.mesh.instanceMatrix.needsUpdate = true;
    ribbon.looks.needsUpdate = true;
  });

  return <primitive object={ribbon.mesh} />;
}
