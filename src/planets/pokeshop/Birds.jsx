// src/planets/pokeshop/Birds.jsx
// The small birds. Each flock circles over its part of the meadow, comes
// down to roost in one of the lone trees for a while, and goes up again. A
// rustle in the grass near a roosting flock puts it up, and the bell
// scatters every flock, each time off a different way.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { between, turnedFrom } from "./meadowState";
import { createSheet } from "../../shared/pixelArt";
import { FLOCKS } from "./roster";
import {
  createInstancedQuad,
  createSpriteMaterial,
  facing,
  noRaycast,
} from "./spriteMaterial";
import { ROOSTS } from "./treeLayout";
import {
  BIRD_FLAP_RATE,
  BIRD_FLY_TIME,
  BIRD_MIN_TURN,
  BIRD_ROOST_TIME,
  BIRD_SCATTER,
  BIRD_SIZE,
  BIRD_SPEED,
} from "./tuning";

const FRAME = { UP: 0, DOWN: 1 };
const MIN_TURN = THREE.MathUtils.degToRad(BIRD_MIN_TURN);

function buildFlock(kind, index) {
  const sheet = createSheet(kind.sprite);
  const material = createSpriteMaterial(sheet);
  const { geometry, looks } = createInstancedQuad(kind.count);
  const mesh = new THREE.InstancedMesh(geometry, material, kind.count);
  mesh.frustumCulled = false;
  mesh.raycast = noRaycast;

  const angle = Math.random() * Math.PI * 2;
  const birds = Array.from({ length: kind.count }, () => ({
    position: new THREE.Vector3(
      kind.home[0] + (Math.random() - 0.5) * 8,
      kind.height + (Math.random() - 0.5) * 3,
      kind.home[1] + (Math.random() - 0.5) * 8,
    ),
    velocity: new THREE.Vector3(),
    // Its own place in the flock, and on the tree.
    offset: new THREE.Vector3(
      (Math.random() - 0.5) * 6,
      (Math.random() - 0.5) * 2.4,
      (Math.random() - 0.5) * 6,
    ),
    perch: new THREE.Vector3(
      (Math.random() - 0.5) * 4,
      -Math.random() * 2,
      (Math.random() - 0.5) * 1.5,
    ),
    phase: Math.random(),
    flip: 1,
    sitting: false,
  }));

  return {
    kind,
    sheet,
    material,
    mesh,
    looks,
    birds,
    angle, // where on its circle the flock is
    spin: index % 2 ? -1 : 1, // which way round it goes
    centre: new THREE.Vector2(kind.home[0], kind.home[1]),
    roosting: false,
    roost: null,
    until: between(BIRD_FLY_TIME) * (0.4 + 0.6 * Math.random()),
    startled: -Infinity, // the last fright it took
    belled: 0, // the last ring of the bell it took
  };
}

// Scratch values.
const target = new THREE.Vector3();
const matrix = new THREE.Matrix4();

/**
 * @param {Object} props.meadow - see meadowState.js
 * @param {boolean} props.still - nothing moves (reduced motion)
 */
export default function Birds({ meadow, still = false }) {
  const camera = useThree((state) => state.camera);
  const flocks = useMemo(() => FLOCKS.map(buildFlock), []);

  useEffect(
    () => () => {
      for (const flock of flocks) {
        flock.mesh.geometry.dispose();
        flock.material.dispose();
        flock.sheet.texture.dispose();
      }
    },
    [flocks],
  );

  /** Everything goes up at once, away from (x, z), and the flock turns. */
  function scatter(flock, x, z, time) {
    for (const bird of flock.birds) {
      bird.sitting = false;
      const awayX = bird.position.x - x;
      const awayZ = bird.position.z - z;
      const far = Math.hypot(awayX, awayZ) || 1;
      bird.velocity.set(
        (awayX / far) * BIRD_SCATTER + (Math.random() - 0.5) * BIRD_SCATTER,
        BIRD_SCATTER * (0.5 + Math.random() * 0.5),
        (awayZ / far) * BIRD_SCATTER + (Math.random() - 0.5) * BIRD_SCATTER,
      );
    }
    // Off round its circle to somewhere new, and perhaps the other way round.
    flock.angle = turnedFrom(flock.angle, MIN_TURN);
    if (Math.random() < 0.5) flock.spin = -flock.spin;
    flock.centre.set(
      flock.kind.home[0] + (Math.random() - 0.5) * 16,
      flock.kind.home[1] + (Math.random() - 0.5) * 16,
    );
    flock.roosting = false;
    flock.until = time + between(BIRD_FLY_TIME);
  }

  function update(flock, time, dt) {
    const { kind, birds } = flock;

    // A fright nearby, or the bell.
    if (meadow.scare.at > flock.startled) {
      flock.startled = meadow.scare.at;
      const from = flock.roosting ? flock.roost : birds[0].position;
      const far = Math.hypot(from.x - meadow.scare.x, from.z - meadow.scare.z);
      if (flock.roosting && far < meadow.scare.radius) {
        scatter(flock, meadow.scare.x, meadow.scare.z, time);
      }
    }
    if (meadow.ring.count !== flock.belled) {
      flock.belled = meadow.ring.count;
      scatter(flock, flock.centre.x, flock.centre.y, time);
    }

    // Time to come down, or to go up again.
    if (time > flock.until) {
      flock.roosting = !flock.roosting;
      if (flock.roosting) {
        flock.roost = ROOSTS[Math.floor(Math.random() * ROOSTS.length)];
        flock.until = time + between(BIRD_ROOST_TIME);
      } else {
        for (const bird of birds) {
          bird.sitting = false;
          bird.velocity.set(
            (Math.random() - 0.5) * 6,
            4 + Math.random() * 3,
            (Math.random() - 0.5) * 6,
          );
        }
        flock.until = time + between(BIRD_FLY_TIME);
      }
    }

    flock.angle += ((flock.spin * BIRD_SPEED * 0.7) / kind.radius) * dt;

    birds.forEach((bird, i) => {
      if (flock.roosting) {
        const { roost } = flock;
        target.set(roost.x, roost.y + roost.height * 0.86, roost.z).add(bird.perch);
      } else {
        target
          .set(
            flock.centre.x + Math.cos(flock.angle) * kind.radius,
            kind.height + Math.sin(flock.angle * 2 + 1) * 3,
            flock.centre.y + Math.sin(flock.angle) * kind.radius * 0.6,
          )
          .add(bird.offset);
      }

      if (!bird.sitting) {
        // Pulled toward its place, and slowed, so it settles rather than
        // swings past for ever.
        target.sub(bird.position);
        const far = target.length();
        bird.velocity.addScaledVector(target, 2.4 * dt);
        bird.velocity.multiplyScalar(1 - Math.min(1, 1.1 * dt));
        bird.velocity.clampLength(0, BIRD_SPEED * 1.6);
        bird.position.addScaledVector(bird.velocity, dt);

        if (flock.roosting && far < 0.6) {
          bird.sitting = true;
          bird.velocity.set(0, 0, 0);
        }
      }

      bird.flip = facing(camera, bird.velocity.x, bird.velocity.z, bird.flip);
      const flap = Math.floor(time * BIRD_FLAP_RATE + bird.phase * 2) % 2;
      const frame = bird.sitting ? FRAME.DOWN : flap ? FRAME.DOWN : FRAME.UP;

      matrix.makeScale(BIRD_SIZE, BIRD_SIZE, 1);
      matrix.setPosition(bird.position);
      flock.mesh.setMatrixAt(i, matrix);
      flock.looks.setXYZW(i, frame, bird.flip, bird.phase, 0);
    });

    flock.mesh.instanceMatrix.needsUpdate = true;
    flock.looks.needsUpdate = true;
  }

  useFrame((_, delta) => {
    // Reduced motion: they hang where they began.
    const dt = still ? 0 : Math.min(delta, 0.1);
    for (const flock of flocks) update(flock, meadow.time, dt);
  });

  return flocks.map((flock) => (
    <primitive key={flock.kind.name} object={flock.mesh} />
  ));
}
