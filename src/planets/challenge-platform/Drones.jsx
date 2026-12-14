// src/planets/challenge-platform/Drones.jsx
// The yard's builder drones. A few go round the dock on a slow loop that
// takes them through the inspection gate, which lights as each comes
// through. The rest wait at the depot until the database bay is clicked:
// then one carries a plate over, holds it in place while the weld burns, and
// flies home another way.
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import Part from "./Part";
import { droneShape } from "./partShapes";
import { NO_POINTER } from "./shared";
import {
  COLORS,
  DEPOT_SPOT,
  DRONE_COUNT,
  DRONE_ROUND_TIME,
  DRONE_SIZE,
  GATE_SPOT,
  LAMP_BRIGHTNESS,
} from "./tuning";
import { useShape } from "./useShape";
import { WELD_DRONES } from "./yardState";

// The loop the drones on their rounds fly: in through the gate, over the
// station, round the far end and back under it.
const ROUND = new THREE.CatmullRomCurve3(
  [
    [GATE_SPOT[0] - 6, 0.3, 0.6],
    GATE_SPOT,
    [GATE_SPOT[0] + 3, 1.6, 4.4],
    [-4, 5.9, 6.6],
    [5, 6.3, 5.4],
    [13, 3.4, 5.8],
    [16.2, -2.5, 4.6],
    [9, -8, 7],
    [-3, -9, 7.8],
    [-13, -6.2, 5.6],
    [GATE_SPOT[0] - 7, -2.6, 2.6],
  ].map((point) => new THREE.Vector3(...point)),
  true,
  "catmullrom",
  0.5,
);

const ROUNDERS = Array.from({ length: DRONE_COUNT }, (_, i) => i);
const WELDERS = Array.from({ length: WELD_DRONES }, (_, i) => i);

const gate = new THREE.Vector3(...GATE_SPOT);
const ahead = new THREE.Vector3(); // scratch
const last = new THREE.Vector3();

/** Where a welding drone waits, by its number. */
function waitingSpot(slot, target) {
  return target.set(DEPOT_SPOT[0] + (slot - 1) * 0.9, DEPOT_SPOT[1] + 0.7, DEPOT_SPOT[2]);
}

/**
 * @param {Object} props.kit - the scene's materials
 * @param {Object} props.yard - the scene's state
 */
export default function Drones({ kit, yard }) {
  const shape = useShape(droneShape);
  const rounders = useRef([]);
  const welders = useRef([]);
  const carried = useRef([]);
  const glares = useRef([]);
  const through = useRef(ROUNDERS.map(() => false));

  const glare = useMemo(() => kit.light(COLORS.weld, LAMP_BRIGHTNESS * 1.6), [kit]);

  useFrame(() => {
    const { time } = yard;

    ROUNDERS.forEach((i) => {
      const drone = rounders.current[i];
      if (!drone) return;
      // With motion kept down each simply waits somewhere on the loop.
      const lap = ((yard.still ? 0 : time / DRONE_ROUND_TIME) + (i + 0.35) / DRONE_COUNT) % 1;
      ROUND.getPointAt(lap, drone.position);
      drone.lookAt(ROUND.getPointAt((lap + 0.004) % 1, ahead));

      // The gate lights once for each time one comes through it.
      const near = drone.position.distanceTo(gate) < 1.3;
      if (near && !through.current[i]) yard.flare("gate", 0.9);
      through.current[i] = near;
    });

    WELDERS.forEach((slot) => {
      const drone = welders.current[slot];
      if (!drone) return;
      const job = yard.jobs.find((entry) => entry.drone === slot);

      if (!job) {
        waitingSpot(slot, drone.position);
        drone.position.y += yard.still ? 0 : 0.06 * Math.sin(time * 1.3 + slot * 2.1);
        drone.rotation.set(0, -Math.PI / 2, 0);
        carried.current[slot].visible = false;
        glares.current[slot].visible = false;
        return;
      }

      last.copy(drone.position);
      yard.jobPlace(job, drone.position);
      if (job.phase === "weld") {
        // It faces the seam and shakes a little with the work.
        drone.position.x += 0.02 * Math.sin(time * 61);
        drone.position.y += 0.02 * Math.sin(time * 47);
        drone.lookAt(job.seam);
      } else if (drone.position.distanceToSquared(last) > 0.000001) {
        drone.lookAt(ahead.copy(drone.position).multiplyScalar(2).sub(last));
      }

      carried.current[slot].visible = job.phase === "fetch";
      const welding = job.phase === "weld";
      glares.current[slot].visible = welding;
      if (welding) {
        glares.current[slot].position.copy(job.seam);
        glares.current[slot].scale.setScalar(0.7 + 0.5 * Math.abs(Math.sin(time * 53 + slot)));
      }
    });
  });

  return (
    <>
      {ROUNDERS.map((i) => (
        <group
          key={i}
          ref={(group) => {
            rounders.current[i] = group;
          }}
          scale={DRONE_SIZE / 0.34}
        >
          {/* A drone is built facing along x; it is flown facing along z. */}
          <group rotation-y={-Math.PI / 2}>
            <Part status="built" dark shape={shape} kit={kit} yard={yard} />
          </group>
        </group>
      ))}

      {WELDERS.map((slot) => (
        <group
          key={slot}
          ref={(group) => {
            welders.current[slot] = group;
          }}
          scale={DRONE_SIZE / 0.34}
        >
          <group rotation-y={-Math.PI / 2}>
            <Part status="built" dark shape={shape} kit={kit} yard={yard} />
          </group>
          {/* The plate it is carrying, slung under it. */}
          <mesh
            ref={(mesh) => {
              carried.current[slot] = mesh;
            }}
            position={[0, -0.36, 0.1]}
            material={kit.hull}
            visible={false}
            raycast={NO_POINTER}
          >
            <boxGeometry args={[0.78, 0.05, 1.05]} />
          </mesh>
        </group>
      ))}

      {/* The welds themselves, each a point of light on its seam. */}
      {WELDERS.map((slot) => (
        <mesh
          key={slot}
          ref={(mesh) => {
            glares.current[slot] = mesh;
          }}
          material={glare}
          visible={false}
          raycast={NO_POINTER}
        >
          <sphereGeometry args={[0.13, 10, 8]} />
        </mesh>
      ))}
    </>
  );
}
