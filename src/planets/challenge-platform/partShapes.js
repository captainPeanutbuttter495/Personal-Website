// src/planets/challenge-platform/partShapes.js
// The shape of each thing on the station, built from boxes, drums and rings.
// Each is returned as a few geometries by what they are made of: `lines` for
// its outline, which is all a planned part shows and what the drawing of any
// part shows; `frame` for the structure that is up once it is being built;
// and `hull`, `windows`, `lamps` and `blinkers` for the plating and lights it
// has once it is built. Everything is already in
// its place on the station, except the ship and the drone, which are built
// about their own middles and moved by whoever draws them.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import {
  PLATE_ARC,
  PLATE_HEIGHT,
  SHIPS,
  plateCell,
  portDirection,
  portSpot,
  socketAngle,
} from "./layout";
import {
  BAY_HEIGHT,
  BAY_RADIUS,
  BAY_SPOT,
  CARGO_SIZE,
  CARGO_SPOT,
  DEPOT_SPOT,
  DOCK_GIRDER,
  DOCK_SIZE,
  DOCK_SPOT,
  FLEET_RAIL_BACK,
  FLEET_RAIL_HEIGHT,
  FLEET_SPACING,
  GATE_RADIUS,
  GATE_SPOT,
  GATE_TUBE,
  HUB_LENGTH,
  HUB_RADIUS,
  OFFICE_SIZE,
  OFFICE_SPOT,
  PLATE_COLUMNS,
  PLATE_GAP,
  PLATE_ROWS,
  PORT_RADIUS,
  SHELL_HEIGHT,
  SHELL_RADIUS,
  SHELL_SPOT,
  SHIP_LENGTH,
  SOCKET_RING_RADIUS,
  SOCKET_SIZE,
  SPINE_LENGTH,
  SPINE_WIDTH,
} from "./tuning";

const TAU = Math.PI * 2;
const HALF = Math.PI / 2;

// Where the spine starts and ends: it stops short of the gate, which the
// drones fly through.
export const SPINE_FROM = GATE_SPOT[0] + 1.8;
export const SPINE_TO = SPINE_FROM + SPINE_LENGTH - 3.2;

/* ---------------- pieces ---------------- */

function placed(geometry, place = [0, 0, 0], turn = [0, 0, 0]) {
  geometry.rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]);
  geometry.translate(...place);
  return geometry;
}

function box(size, place, turn) {
  return placed(new THREE.BoxGeometry(...size), place, turn);
}

/** A drum lying along `axis` ("x", "y" or "z"). */
function drum(radius, length, axis, place, sides = 24) {
  const geometry = new THREE.CylinderGeometry(radius, radius, length, sides);
  if (axis === "x") geometry.rotateZ(HALF);
  if (axis === "z") geometry.rotateX(HALF);
  return placed(geometry, place);
}

function ball(radius, place) {
  return placed(new THREE.SphereGeometry(radius, 10, 8), place);
}

const along = new THREE.Vector3(); // scratch
const turnTo = new THREE.Quaternion();
const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);

/** A square beam from one point to another. */
function beam(from, to, thick) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const geometry = new THREE.BoxGeometry(start.distanceTo(end), thick, thick);
  turnTo.setFromUnitVectors(X_AXIS, along.subVectors(end, start).normalize());
  geometry.applyQuaternion(turnTo);
  geometry.translate(...start.lerp(end, 0.5).toArray());
  return geometry;
}

const Z_AXIS = new THREE.Vector3(0, 0, 1);

/** A round tube from one point to another. */
function tube(from, to, radius, sides = 16) {
  const geometry = drum(radius, from.distanceTo(to), "x", [0, 0, 0], sides);
  turnTo.setFromUnitVectors(X_AXIS, along.subVectors(to, from).normalize());
  geometry.applyQuaternion(turnTo);
  geometry.translate(...from.clone().lerp(to, 0.5).toArray());
  return geometry;
}

/** Line segments from a list of [from, to] pairs of points. */
function segments(pairs) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pairs.flat(2), 3));
  return geometry;
}

/** A circle of line segments about `centre`, facing along `axis`. */
function circle(radius, centre, axis = [0, 1, 0], points = 48) {
  turnTo.setFromUnitVectors(Y_AXIS, along.set(...axis).normalize());
  const middle = new THREE.Vector3(...centre);
  const ring = Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * TAU;
    return new THREE.Vector3(Math.sin(angle) * radius, 0, Math.cos(angle) * radius)
      .applyQuaternion(turnTo)
      .add(middle)
      .toArray();
  });
  return segments(ring.map((point, i) => [point, ring[(i + 1) % points]]));
}

/** The sharp edges of some geometries, as one geometry of line segments. */
function edgesOf(list, sharper = 30) {
  const edges = list.map((geometry) => new THREE.EdgesGeometry(geometry, sharper));
  return joined(edges);
}

/** Several geometries as one; the several are thrown away. */
function joined(list) {
  if (!list.length) return null;
  const whole = mergeGeometries(list, false);
  list.forEach((geometry) => geometry.dispose());
  return whole;
}

/** A shape from lists of pieces, by what each is made of. */
function shape({
  frame = [],
  hull = [],
  windows = [],
  lamps = [],
  blinkers = [],
  lines = [],
  outline = hull,
}) {
  const drawn = [...lines];
  if (outline.length) drawn.push(edgesOf(outline));
  return {
    lines: joined(drawn),
    frame: joined(frame),
    hull: joined(hull),
    windows: joined(windows),
    lamps: joined(lamps),
    blinkers: joined(blinkers),
  };
}

/** Throws a shape's geometries away. */
export function disposeShape(made) {
  Object.values(made).forEach((geometry) => geometry?.dispose());
}

/* ---------------- the built parts ---------------- */

/** The drafting office: a cabin over the spine, its windows lit. */
export function officeShape() {
  const [x, y, z] = OFFICE_SPOT;
  const [wide, high, deep] = OFFICE_SIZE;
  const top = y + high / 2;
  const cabin = box(OFFICE_SIZE, OFFICE_SPOT);
  const roof = box([wide * 0.62, 0.42, deep * 0.66], [x, top + 0.21, z]);
  const neckLength = y - high / 2 - SPINE_WIDTH / 2;

  const windows = [];
  for (let i = 0; i < 5; i++) {
    const across = (i - 2) * (wide / 5.6);
    windows.push(box([0.36, 0.56, 0.06], [x + across, y + 0.12, z + deep / 2 + 0.02]));
    windows.push(box([0.36, 0.56, 0.06], [x + across, y + 0.12, z - deep / 2 - 0.02]));
  }
  windows.push(box([0.06, 0.56, 0.5], [x - wide / 2 - 0.02, y + 0.12, z + 0.5]));
  windows.push(box([0.06, 0.56, 0.5], [x - wide / 2 - 0.02, y + 0.12, z - 0.5]));

  return shape({
    hull: [
      cabin,
      roof,
      drum(0.42, neckLength, "y", [x, SPINE_WIDTH / 2 + neckLength / 2, z], 12),
      drum(0.035, 1.7, "y", [x + wide * 0.3, top + 0.42 + 0.85, z - deep * 0.2], 6),
    ],
    windows,
    blinkers: [ball(0.09, [x + wide * 0.3, top + 0.42 + 1.75, z - deep * 0.2])],
    outline: [cabin, roof],
  });
}

/** The core hub: a drum on the spine, with a band of windows at each end. */
export function hubShape() {
  const body = drum(HUB_RADIUS, HUB_LENGTH, "x", [0, 0, 0], 28);
  const collars = [-1, 1].map((end) =>
    drum(HUB_RADIUS + 0.2, 0.42, "x", [end * (HUB_LENGTH / 2 - 0.12), 0, 0], 28),
  );

  const windows = [];
  for (const band of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      windows.push(
        placed(
          box([0.62, 0.06, 0.3], [band * HUB_LENGTH * 0.2, HUB_RADIUS + 0.02, 0]),
          [0, 0, 0],
          [((i + 0.5) / 10) * TAU, 0, 0],
        ),
      );
    }
  }

  // The drum's own edges are only its two rims; four lines along it show
  // its length.
  const lengthways = [0, 1, 2, 3].map((i) => {
    const angle = (i / 4) * TAU + TAU / 8;
    const up = Math.cos(angle) * HUB_RADIUS;
    const out = Math.sin(angle) * HUB_RADIUS;
    return [
      [-HUB_LENGTH / 2, up, out],
      [HUB_LENGTH / 2, up, out],
    ];
  });

  return shape({
    hull: [body, ...collars],
    windows,
    lines: [segments(lengthways)],
  });
}

/** The inspection gate: a ring on the end of the spine. */
export function gateShape() {
  const [x, y, z] = GATE_SPOT;
  const ring = placed(new THREE.TorusGeometry(GATE_RADIUS, GATE_TUBE, 10, 56), GATE_SPOT, [0, HALF, 0]);
  const clamps = [0, 1, 2, 3].map((i) =>
    placed(box([0.5, 0.5, 0.7], [0, GATE_RADIUS, 0]), GATE_SPOT, [(i / 4) * TAU + TAU / 8, 0, 0]),
  );

  return shape({
    hull: [ring, ...clamps],
    lines: [
      circle(GATE_RADIUS + GATE_TUBE, [x, y, z], [1, 0, 0], 64),
      circle(GATE_RADIUS - GATE_TUBE, [x, y, z], [1, 0, 0], 64),
    ],
    outline: clamps,
  });
}

/** Where lamp `i` of `count` sits on the gate's ring. */
export function gateLampSpot(i, count, target = new THREE.Vector3()) {
  const angle = (i / count) * TAU;
  return target.set(
    GATE_SPOT[0] - GATE_TUBE - 0.03,
    GATE_SPOT[1] + Math.cos(angle) * GATE_RADIUS,
    GATE_SPOT[2] + Math.sin(angle) * GATE_RADIUS,
  );
}

/** The spine everything hangs on, and the struts that hold the gate. */
export function spineShape() {
  const length = SPINE_TO - SPINE_FROM;
  const middle = (SPINE_FROM + SPINE_TO) / 2;
  const main = box([length, SPINE_WIDTH, SPINE_WIDTH], [middle, 0, 0]);

  const ribs = [];
  for (let x = SPINE_FROM + 1.2; x < SPINE_TO; x += 2.4) {
    if (Math.abs(x) < HUB_LENGTH / 2 + 0.3) continue; // the hub is there
    ribs.push(box([0.12, SPINE_WIDTH * 1.9, SPINE_WIDTH * 1.9], [x, 0, 0]));
  }

  const struts = [0, 1, 2, 3].map((i) => {
    const angle = (i / 4) * TAU + TAU / 8;
    return beam(
      [SPINE_FROM, 0, 0],
      [GATE_SPOT[0], Math.cos(angle) * GATE_RADIUS, Math.sin(angle) * GATE_RADIUS],
      0.1,
    );
  });

  return shape({ hull: [main, ...ribs, ...struts], outline: [main] });
}

/** The depot the drones fetch plates from: a deck, a stack of plates, a mast. */
export function depotShape() {
  const [x, y, z] = DEPOT_SPOT;
  const deck = box([3, 0.18, 1.9], DEPOT_SPOT);
  const stack = [0, 1, 2, 3].map((i) =>
    box([1.15, 0.07, 0.95], [x - 0.7, y + 0.16 + i * 0.1, z - 0.2], [0, 0.12 * i, 0]),
  );

  return shape({
    hull: [
      deck,
      ...stack,
      drum(0.04, 1.5, "y", [x + 1.25, y + 0.84, z - 0.7], 6),
      beam([x, y, z], [SPINE_TO, 0, 0], 0.09),
    ],
    blinkers: [ball(0.09, [x + 1.25, y + 1.64, z - 0.7])],
    outline: [deck],
  });
}

/* ---------------- the parts in progress ---------------- */

/** One module socket: an empty frame on a strut from the hub. */
export function socketShape(i) {
  const angle = socketAngle(i);
  const [long, out, round] = SOCKET_SIZE;
  const turn = [angle, 0, 0];
  // Built standing straight up over the hub, then turned to its place.
  const frame = placed(box(SOCKET_SIZE, [0, SOCKET_RING_RADIUS, 0]), [0, 0, 0], turn);
  const inner = SOCKET_RING_RADIUS - out / 2;
  const foot = placed(box([long * 0.86, 0.08, round * 0.86], [0, inner, 0]), [0, 0, 0], turn);
  const strut = placed(
    drum(0.09, inner - HUB_RADIUS, "y", [0, (inner + HUB_RADIUS) / 2, 0], 6),
    [0, 0, 0],
    turn,
  );

  // What fills the frame once the module is built.
  const module = placed(
    box([long * 0.94, out * 0.94, round * 0.94], [0, SOCKET_RING_RADIUS, 0]),
    [0, 0, 0],
    turn,
  );
  const windows = [-1, 1].map((side) =>
    placed(
      box([0.32, 0.05, 0.24], [side * long * 0.24, SOCKET_RING_RADIUS + out / 2, 0]),
      [0, 0, 0],
      turn,
    ),
  );

  const made = shape({ frame: [foot, strut], hull: [module], windows, outline: [frame] });
  frame.dispose();
  return made;
}

/** The database bay's frame: two end caps, a core, and ribs for the plates. */
export function bayShape() {
  const [x, y, z] = BAY_SPOT;
  const caps = [-1, 1].map((end) =>
    drum(BAY_RADIUS + 0.1, 0.3, "y", [x, y + end * (BAY_HEIGHT / 2 + 0.15), z], 32),
  );
  const core = drum(BAY_RADIUS * 0.3, BAY_HEIGHT, "y", BAY_SPOT, 16);

  const ribs = [];
  for (let row = 0; row <= PLATE_ROWS; row++) {
    ribs.push(circle(BAY_RADIUS, [x, y - BAY_HEIGHT / 2 + row * PLATE_HEIGHT, z], [0, 1, 0], 64));
  }
  const uprights = Array.from({ length: PLATE_COLUMNS }, (_, column) => {
    const angle = column * PLATE_ARC;
    const px = x + Math.sin(angle) * BAY_RADIUS;
    const pz = z + Math.cos(angle) * BAY_RADIUS;
    return [
      [px, y - BAY_HEIGHT / 2, pz],
      [px, y + BAY_HEIGHT / 2, pz],
    ];
  });

  return shape({ frame: [...caps, core], lines: [...ribs, segments(uprights)] });
}

/** Plate `n` of the bay: a piece of its skin. */
export function plateShape(n) {
  const { column, row } = plateCell(n);
  const seam = PLATE_GAP / BAY_RADIUS; // the gap, as an angle
  const geometry = new THREE.CylinderGeometry(
    BAY_RADIUS + 0.03,
    BAY_RADIUS + 0.03,
    PLATE_HEIGHT - PLATE_GAP * 2,
    5,
    1,
    true,
    column * PLATE_ARC + seam,
    PLATE_ARC - seam * 2,
  );
  geometry.translate(
    BAY_SPOT[0],
    BAY_SPOT[1] + (row + 0.5) * PLATE_HEIGHT - BAY_HEIGHT / 2,
    BAY_SPOT[2],
  );
  return geometry;
}

/* ---------------- the planned parts ---------------- */

/** The app shell: a low round deck under the hub, drawn but not built. */
export function shellShape() {
  const [x, y, z] = SHELL_SPOT;
  const top = y + SHELL_HEIGHT / 2;
  const bottom = y - SHELL_HEIGHT / 2;
  const SPOKES = 10;

  const spokes = [];
  const uprights = [];
  for (let i = 0; i < SPOKES; i++) {
    const angle = (i / SPOKES) * TAU;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    spokes.push([
      [x + sin * SHELL_RADIUS * 0.36, top, z + cos * SHELL_RADIUS * 0.36],
      [x + sin * SHELL_RADIUS, top, z + cos * SHELL_RADIUS],
    ]);
    uprights.push([
      [x + sin * SHELL_RADIUS, top, z + cos * SHELL_RADIUS],
      [x + sin * SHELL_RADIUS, bottom, z + cos * SHELL_RADIUS],
    ]);
  }
  // The way up to the hub.
  const lift = [-0.32, 0.32].map((off) => [
    [x + off, top, z],
    [off, -HUB_RADIUS, 0],
  ]);

  const windows = Array.from({ length: 14 }, (_, i) =>
    placed(box([0.5, 0.3, 0.06], [0, 0, SHELL_RADIUS + 0.02]), SHELL_SPOT, [0, (i / 14) * TAU, 0]),
  );

  return shape({
    hull: [
      drum(SHELL_RADIUS, SHELL_HEIGHT, "y", SHELL_SPOT, 40),
      tube(new THREE.Vector3(x, top, z), new THREE.Vector3(0, -HUB_RADIUS, 0), 0.34, 10),
    ],
    windows,
    outline: [],
    lines: [
      circle(SHELL_RADIUS, [x, top, z], [0, 1, 0], 72),
      circle(SHELL_RADIUS, [x, bottom, z], [0, 1, 0], 72),
      circle(SHELL_RADIUS * 0.36, [x, top, z], [0, 1, 0], 40),
      segments([...spokes, ...uprights, ...lift]),
    ],
  });
}

/** Docking port `i`: a short tube out from the shell, with a collar at its mouth. */
export function portShape(i) {
  const direction = portDirection(i).toArray();
  const rings = [0.12, 0.55, 1].map((share) =>
    circle(PORT_RADIUS, portSpot(i, share).toArray(), direction, 28),
  );
  const collar = circle(PORT_RADIUS * 1.4, portSpot(i, 1).toArray(), direction, 32);

  const foot = portSpot(i, 0.12);
  const mouth = portSpot(i, 1);
  const side = new THREE.Vector3(direction[2], 0, -direction[0]).multiplyScalar(PORT_RADIUS);
  const lengthways = [
    [side.x, 0, side.z],
    [-side.x, 0, -side.z],
    [0, PORT_RADIUS, 0],
    [0, -PORT_RADIUS, 0],
  ].map(([dx, dy, dz]) => [
    [foot.x + dx, foot.y + dy, foot.z + dz],
    [mouth.x + dx, mouth.y + dy, mouth.z + dz],
  ]);

  const rim = new THREE.TorusGeometry(PORT_RADIUS * 1.3, 0.09, 8, 28);
  rim.applyQuaternion(turnTo.setFromUnitVectors(Z_AXIS, along.set(...direction)));
  rim.translate(mouth.x, mouth.y, mouth.z);

  return shape({
    hull: [tube(portSpot(i, 0), mouth, PORT_RADIUS, 16), rim],
    outline: [],
    lines: [...rings, collar, segments(lengthways)],
  });
}

/** The cargo dock: a frame with containers in it, on a boom from the spine. */
export function cargoShape() {
  const [x, y, z] = CARGO_SPOT;
  const [wide, high, deep] = CARGO_SIZE;
  const frame = box(CARGO_SIZE, CARGO_SPOT);
  const containers = [-1, 0, 1].map((i) =>
    box([wide * 0.24, high * 0.5, deep * 0.72], [x + i * wide * 0.3, y - high * 0.2, z]),
  );
  const boom = [-0.25, 0.25].map((off) => [
    [SPINE_TO, 0, off],
    [x - wide * 0.2, y + high / 2, z + off],
  ]);

  const made = shape({
    hull: [
      ...containers,
      box([wide, 0.14, deep], [x, y - high / 2, z]),
      ...boom.map(([from, to]) => beam(from, to, 0.1)),
    ],
    lines: [segments(boom)],
    outline: [frame, ...containers],
  });
  frame.dispose();
  return made;
}

/* ---------------- the dry dock and the fleet ---------------- */

/** The cage the station is built in, and the rail the fleet is moored to. */
export function dockShape() {
  const [x, y, z] = DOCK_SPOT;
  const [long, high, wide] = DOCK_SIZE;
  const g = DOCK_GIRDER;
  const girders = [];
  const lines = [];

  for (const up of [-1, 1]) {
    for (const across of [-1, 1]) {
      const py = y + (up * high) / 2;
      const pz = z + (across * wide) / 2;
      girders.push(box([long, g, g], [x, py, pz]));
      lines.push([
        [x - long / 2, py, pz],
        [x + long / 2, py, pz],
      ]);
    }
  }
  for (const share of [-0.5, -1 / 6, 1 / 6, 0.5]) {
    const px = x + share * long;
    for (const side of [-1, 1]) {
      girders.push(box([g, high, g], [px, y, z + (side * wide) / 2]));
      girders.push(box([g, g, wide], [px, y + (side * high) / 2, z]));
      lines.push([
        [px, y - high / 2, z + (side * wide) / 2],
        [px, y + high / 2, z + (side * wide) / 2],
      ]);
      lines.push([
        [px, y + (side * high) / 2, z - wide / 2],
        [px, y + (side * high) / 2, z + wide / 2],
      ]);
    }
  }

  // The rail along the back, hung from the top of the cage.
  const railY = y + FLEET_RAIL_HEIGHT;
  const railZ = z + FLEET_RAIL_BACK;
  const railLong = (SHIPS.length - 1) * FLEET_SPACING + 3;
  girders.push(box([railLong, g * 0.8, g * 0.8], [x, railY, railZ]));
  lines.push([
    [x - railLong / 2, railY, railZ],
    [x + railLong / 2, railY, railZ],
  ]);
  for (const share of [-0.45, 0, 0.45]) {
    girders.push(
      beam([x + share * railLong, railY, railZ], [x + share * railLong, y + high / 2, z - wide / 2], g * 0.6),
    );
  }

  return shape({ hull: girders, lines: [segments(lines)], outline: [] });
}

/** A moored ship, about its own middle, nose to the right, with its line up to the rail. */
export function shipShape() {
  const body = drum(0.3, SHIP_LENGTH * 0.62, "x", [0, 0, 0], 12);
  const nose = placed(new THREE.ConeGeometry(0.3, SHIP_LENGTH * 0.3, 12), [SHIP_LENGTH * 0.46, 0, 0], [0, 0, -HALF]);
  const engine = drum(0.2, SHIP_LENGTH * 0.12, "x", [-SHIP_LENGTH * 0.37, 0, 0], 10);
  const fins = [
    box([SHIP_LENGTH * 0.24, 0.04, 1], [-SHIP_LENGTH * 0.22, 0, 0]),
    box([SHIP_LENGTH * 0.24, 0.62, 0.04], [-SHIP_LENGTH * 0.22, 0.18, 0]),
  ];

  return shape({
    hull: [body, nose, engine, ...fins, drum(0.02, 0.85, "y", [0, 0.72, 0], 5)],
    outline: [body, nose, ...fins],
  });
}

/** A builder drone, about its own middle, facing along x. */
export function droneShape() {
  const body = box([0.9, 0.34, 0.5]);
  const pods = [-1, 1].map((side) => box([0.5, 0.2, 0.2], [-0.1, 0, side * 0.4]));
  return shape({
    hull: [body, ...pods, beam([0.3, -0.17, 0], [0.75, -0.5, 0], 0.05)],
    lamps: [ball(0.09, [0.47, 0.06, 0])],
    windows: [box([0.05, 0.14, 0.3], [-0.47, 0, 0])],
    outline: [body],
  });
}
