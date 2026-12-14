// src/planets/challenge-platform/Station.jsx
// The station itself: the spine and what hangs on it. The drafting office,
// the core hub and the inspection gate are built; the module sockets round
// the hub are frames; the app shell, its five docking ports and the cargo
// dock are only drawn. Which is which comes from parts.js. The database bay
// is drawn apart (DatabaseBay.jsx), as its plates come and go.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import Part from "./Part";
import { SOCKETS } from "./layout";
import {
  cargoShape,
  depotShape,
  dockShape,
  gateLampSpot,
  gateShape,
  hubShape,
  officeShape,
  portShape,
  shellShape,
  socketShape,
  spineShape,
} from "./partShapes";
import { ROLES, statusOf } from "./parts";
import { NO_POINTER } from "./shared";
import {
  CARGO_SIZE,
  COLORS,
  FLARE_TIME,
  GATE_LAMPS,
  LAMP_BRIGHTNESS,
  OFFICE_SIZE,
  SHELL_HEIGHT,
  SHELL_RADIUS,
} from "./tuning";
import { useShape } from "./useShape";

function Socket({ i, ...rest }) {
  const shape = useShape(socketShape, i);
  return <Part id={`socket-${i}`} status={statusOf("sockets")} shape={shape} {...rest} />;
}

function Port({ i, ...rest }) {
  const shape = useShape(portShape, i);
  return <Part id={`port-${ROLES[i].id}`} status={statusOf("shell")} shape={shape} {...rest} />;
}

const lampColor = new THREE.Color(); // scratch
const lampPlace = new THREE.Object3D();

/**
 * The lamps round the inspection gate. One light runs round the ring; when
 * something has just come through, they all come on.
 */
function GateLamps({ kit, yard }) {
  const lamps = useRef();
  const material = useMemo(() => kit.light("#ffffff", 1), [kit]);
  const amber = useMemo(() => new THREE.Color(COLORS.amber), []);

  useEffect(() => {
    for (let i = 0; i < GATE_LAMPS; i++) {
      gateLampSpot(i, GATE_LAMPS, lampPlace.position);
      lampPlace.updateMatrix();
      lamps.current.setMatrixAt(i, lampPlace.matrix);
    }
    lamps.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    const age = yard.time - (yard.flareAt.gate ?? -Infinity);
    const passed = age >= 0 && age < FLARE_TIME ? 1 - age / FLARE_TIME : 0;
    const head = yard.still ? -1 : (yard.time * 2.2) % GATE_LAMPS;

    for (let i = 0; i < GATE_LAMPS; i++) {
      // How far behind the running light this lamp is, in lamps.
      const behind = head < 0 ? GATE_LAMPS : (head - i + GATE_LAMPS) % GATE_LAMPS;
      const running = Math.max(0, 1 - behind / 3.5);
      const power = 0.22 + Math.max(running, passed);
      lamps.current.setColorAt(i, lampColor.copy(amber).multiplyScalar(power * LAMP_BRIGHTNESS));
    }
    lamps.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={lamps}
      args={[undefined, undefined, GATE_LAMPS]}
      material={material}
      raycast={NO_POINTER}
    >
      <sphereGeometry args={[0.085, 8, 6]} />
    </instancedMesh>
  );
}

/**
 * @param {Object} props.kit - the scene's materials
 * @param {Object} props.yard - the scene's state
 * @param {Function} props.onHover - called with the id of the part the pointer is on, or null
 * @param {Function} props.onPick - called with a part's id when it is clicked
 */
export default function Station({ kit, yard, onHover, onPick }) {
  const spine = useShape(spineShape);
  const depot = useShape(depotShape);
  const dock = useShape(dockShape);
  const office = useShape(officeShape);
  const hub = useShape(hubShape);
  const gate = useShape(gateShape);
  const shell = useShape(shellShape);
  const cargo = useShape(cargoShape);

  const scenery = { kit, yard };
  const part = { kit, yard, onHover, onPick };

  return (
    <>
      <Part status="built" lines="dock" dark shape={dock} {...scenery} />
      <Part status="built" shape={spine} {...scenery} />
      <Part status="built" shape={depot} {...scenery} />

      <Part
        id="office"
        status={statusOf("office")}
        shape={office}
        hit={<boxGeometry args={OFFICE_SIZE.map((side) => side + 0.5)} />}
        {...part}
      />
      <Part id="hub" status={statusOf("hub")} shape={hub} {...part} />
      <Part id="gate" status={statusOf("gate")} shape={gate} {...part} />
      {statusOf("gate") === "built" && <GateLamps kit={kit} yard={yard} />}

      {SOCKETS.map((i) => (
        <Socket key={i} i={i} {...part} />
      ))}

      <Part
        id="shell"
        status={statusOf("shell")}
        shape={shell}
        hit={<cylinderGeometry args={[SHELL_RADIUS, SHELL_RADIUS, SHELL_HEIGHT + 0.9, 24]} />}
        {...part}
      />
      {ROLES.map((role, i) => (
        <Port key={role.id} i={i} {...part} />
      ))}
      <Part
        id="cargo"
        status={statusOf("cargo")}
        shape={cargo}
        hit={<boxGeometry args={CARGO_SIZE} />}
        {...part}
      />
    </>
  );
}
