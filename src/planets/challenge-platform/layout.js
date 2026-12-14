// src/planets/challenge-platform/layout.js
// Where everything on the station is, worked out from tuning.js: each module
// socket, each plate of the database bay, each docking port, each moored
// ship. The shapes, the pointer's targets, the scan ring, the drones and the
// entry's route all ask here, so they agree.
import * as THREE from "three";

import { PLANETS } from "../index";
import { ROLES } from "./parts";
import {
  BAY_HEIGHT,
  BAY_RADIUS,
  BAY_SPOT,
  CARGO_SIZE,
  CARGO_SPOT,
  DOCK_SPOT,
  FLEET_RAIL_BACK,
  FLEET_RAIL_HEIGHT,
  FLEET_SPACING,
  GATE_RADIUS,
  GATE_SPOT,
  HUB_RADIUS,
  OFFICE_SIZE,
  OFFICE_SPOT,
  PLATE_COLUMNS,
  PLATE_ROWS,
  PORT_FAN,
  PORT_REACH,
  SHELL_RADIUS,
  SHELL_SPOT,
  SOCKET_COUNT,
  SOCKET_RING_RADIUS,
} from "./tuning";

const TAU = Math.PI * 2;

/* ---------------- module sockets ---------------- */

/** The angle round the spine of socket `i`: none stands straight up or down. */
export function socketAngle(i) {
  return ((i + 0.5) / SOCKET_COUNT) * TAU;
}

/** Where socket `i` is: on a ring round the hub, across the spine. */
export function socketSpot(i, target = new THREE.Vector3()) {
  const angle = socketAngle(i);
  return target.set(0, Math.cos(angle) * SOCKET_RING_RADIUS, Math.sin(angle) * SOCKET_RING_RADIUS);
}

export const SOCKETS = Array.from({ length: SOCKET_COUNT }, (_, i) => i);

/* ---------------- the database bay's plates ---------------- */

export const PLATES_TOTAL = PLATE_COLUMNS * PLATE_ROWS;
export const PLATE_ARC = TAU / PLATE_COLUMNS;
export const PLATE_HEIGHT = BAY_HEIGHT / PLATE_ROWS;

/** Which column and row plate `n` is in: the rows fill from the bottom. */
export function plateCell(n) {
  return { column: n % PLATE_COLUMNS, row: Math.floor(n / PLATE_COLUMNS) };
}

/** The angle round the bay of the middle of plate `n`. */
export function plateAngle(n) {
  return (plateCell(n).column + 0.5) * PLATE_ARC;
}

/** The middle of plate `n`, on the bay's skin. */
export function plateSpot(n, target = new THREE.Vector3(), out = 0) {
  const angle = plateAngle(n);
  const reach = BAY_RADIUS + out;
  return target.set(
    BAY_SPOT[0] + Math.sin(angle) * reach,
    BAY_SPOT[1] + (plateCell(n).row + 0.5) * PLATE_HEIGHT - BAY_HEIGHT / 2,
    BAY_SPOT[2] + Math.cos(angle) * reach,
  );
}

/** True when two plates touch, side by side or one over the other. */
export function platesTouch(a, b) {
  const one = plateCell(a);
  const other = plateCell(b);
  const round = Math.abs(one.column - other.column);
  const columns = Math.min(round, PLATE_COLUMNS - round);
  return columns + Math.abs(one.row - other.row) <= 1;
}

/* ---------------- docking ports ---------------- */

/** The way port `i` points, level, out from the front of the shell. */
export function portDirection(i, target = new THREE.Vector3()) {
  const share = ROLES.length > 1 ? i / (ROLES.length - 1) - 0.5 : 0;
  const angle = THREE.MathUtils.degToRad(PORT_FAN) * share;
  return target.set(Math.sin(angle), 0, Math.cos(angle));
}

/** A point on port `i`: 0 where it leaves the shell, 1 at its mouth. */
export function portSpot(i, along = 1, target = new THREE.Vector3()) {
  portDirection(i, target).multiplyScalar(SHELL_RADIUS + PORT_REACH * along);
  return target.set(target.x + SHELL_SPOT[0], SHELL_SPOT[1], target.z + SHELL_SPOT[2]);
}

export function portIndex(roleId) {
  return ROLES.findIndex((role) => role.id === roleId);
}

/* ---------------- the moored fleet ---------------- */

// The other planets of the galaxy, one ship each: the centre planet first,
// then the two rings in the registry's order.
export const SHIPS = PLANETS.filter((planet) => planet.route !== "ChallengePlatform");

export function shipSpot(i, target = new THREE.Vector3()) {
  return target.set(
    DOCK_SPOT[0] + (i - (SHIPS.length - 1) / 2) * FLEET_SPACING,
    DOCK_SPOT[1] + FLEET_RAIL_HEIGHT - 1.15,
    DOCK_SPOT[2] + FLEET_RAIL_BACK,
  );
}

/* ---------------- the middle and reach of anything ---------------- */

const centre = new THREE.Vector3(); // scratch

/**
 * The middle of the thing with this id, and how far it reaches from there:
 * what the scan ring sweeps and what the pointer has to be on. Null for an
 * id that is nothing here.
 */
export function boundsOf(id) {
  switch (id) {
    case "office":
      return { centre: new THREE.Vector3(...OFFICE_SPOT), radius: Math.max(...OFFICE_SIZE) * 0.72 };
    case "hub":
      return { centre: new THREE.Vector3(0, 0, 0), radius: HUB_RADIUS * 1.25 };
    case "gate":
      return { centre: new THREE.Vector3(...GATE_SPOT), radius: GATE_RADIUS * 1.12 };
    case "sockets":
      return { centre: new THREE.Vector3(0, 0, 0), radius: SOCKET_RING_RADIUS + 1.2 };
    case "bay":
      return { centre: new THREE.Vector3(...BAY_SPOT), radius: Math.hypot(BAY_RADIUS, BAY_HEIGHT / 2) };
    case "shell":
      return { centre: new THREE.Vector3(...SHELL_SPOT), radius: SHELL_RADIUS * 1.05 };
    case "cargo":
      return { centre: new THREE.Vector3(...CARGO_SPOT), radius: Math.max(...CARGO_SIZE) * 0.72 };
    default:
      break;
  }

  const [kind, which] = id.split("-");
  if (kind === "socket") {
    return { centre: socketSpot(Number(which), centre).clone(), radius: 1.25 };
  }
  if (kind === "port") {
    const i = portIndex(which);
    return i < 0 ? null : { centre: portSpot(i, 0.6, centre).clone(), radius: 1.25 };
  }
  if (kind === "ship") {
    return { centre: shipSpot(Number(which), centre).clone(), radius: 1.3 };
  }
  return null;
}
