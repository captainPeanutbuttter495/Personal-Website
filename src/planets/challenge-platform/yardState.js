// src/planets/challenge-platform/yardState.js
// What the things in the scene tell one another: which plates are on the
// database bay and which drone is welding, what is being scanned, how far the
// blueprint has spread across the station, where a team's entry has got to.
// It changes every frame and is read every frame, so it is a plain object
// kept out of React's state.
import * as THREE from "three";

import {
  PLATES_TOTAL,
  boundsOf,
  plateAngle,
  plateSpot,
  platesTouch,
  portIndex,
  portSpot,
  socketSpot,
} from "./layout";
import { ENTRY_STEPS, ROLES, SOCKET_NAMES, statusOf } from "./parts";
import {
  BAY_SPOT,
  CARGO_SPOT,
  DEPOT_SPOT,
  ENTRY_TIME,
  ENTRY_WANDER,
  FULL_HOLD_TIME,
  HUB_RADIUS,
  PLATES_AT_START,
  SCAN_TIME,
  SHELL_SPOT,
  SIGNALS,
  SPARKS_PER_WELD,
  UNPLATE_EVERY,
  UPLOAD_TIME,
  WELD_FETCH_TIME,
  WELD_RETURN_TIME,
  WELD_SWING,
  WELD_TIME,
  WIPE_REACH,
  WIPE_TIME,
} from "./tuning";

const { clamp, lerp } = THREE.MathUtils;

export const WELD_DRONES = 3; // drones that can be out welding at once
const ENTRY_FADE = 0.9; // seconds an entry's light takes to go out at the end

/** A number between the two of a [least, most] pair. */
export function between([least, most]) {
  return least + Math.random() * (most - least);
}

/** One of `count` things, by number, never the one picked `last`. */
function another(count, last) {
  if (count < 2) return 0;
  return (last + 1 + Math.floor(Math.random() * (count - 1))) % count;
}

export function smooth(share) {
  const t = clamp(share, 0, 1);
  return t * t * (3 - 2 * t);
}

function directions(list) {
  return list.map((entry) => new THREE.Vector3(...entry).normalize());
}

// The ways a scan can sweep a part.
const SWEEPS = directions([
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
  [1, 1, 0],
  [-1, 1, 0],
  [1, -1, 0.4],
  [-1, -1, 0.4],
]);

// The ways the blueprint can spread across the station.
const WIPES = directions([
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [1, 0.7, 0],
  [-1, 0.7, 0],
  [1, -0.7, 0],
  [-1, -0.7, 0],
]);

/** Which socket has this name in the drawing. */
function socketNamed(name) {
  return Number(Object.keys(SOCKET_NAMES).find((key) => SOCKET_NAMES[key] === name));
}

// Where each of an entry's steps happens, and which stop of its route that is.
const STEP_PLACE = {
  register: "shell",
  team: `socket-${socketNamed("teams")}`,
  submit: `socket-${socketNamed("submissions")}`,
  screened: "hub",
  judged: `socket-${socketNamed("judging")}`,
  results: "shell",
};
const STEP_STOP = { register: 2, team: 4, submit: 6, screened: 7, judged: 8, results: 12 };
const LAST_STOP = 12;

/** A point a share `s` of the way along a bowed path, written into `target`. */
export function bowed(from, bend, to, s, target) {
  const back = 1 - s;
  return target
    .copy(from)
    .multiplyScalar(back * back)
    .addScaledVector(bend, 2 * back * s)
    .addScaledVector(to, s * s);
}

// How many of the bay's plates are on to begin with: all of them once the
// database is built, none while it is only planned.
const BAY_STATUS = statusOf("bay");
const PLATES_FIRST =
  BAY_STATUS === "built"
    ? PLATES_TOTAL
    : BAY_STATUS === "planned"
      ? 0
      : Math.min(PLATES_AT_START, PLATES_TOTAL);

const scratch = new THREE.Vector3();
const bayMiddle = new THREE.Vector3(...BAY_SPOT);

/**
 * A point for a path from `from` to `to` to bow toward: off to one side of
 * the straight line, a new side each time, and never the side the database
 * bay is on.
 */
function bendBetween(from, to) {
  const middle = new THREE.Vector3().lerpVectors(from, to, 0.5);
  const along = scratch.subVectors(to, from).normalize();
  const side = new THREE.Vector3().randomDirection();
  side.addScaledVector(along, -side.dot(along));
  if (side.lengthSq() < 0.0001) side.set(0, 1, 0);
  side.normalize();
  if (side.dot(scratch.subVectors(middle, bayMiddle)) < 0) side.negate();
  return middle.addScaledVector(side, between(WELD_SWING));
}

export function createYard() {
  const yard = {
    time: 0, // seconds the scene has been moving
    still: false, // true when motion is to be kept down

    /* What is lit: when each thing last flared, how hard, in which colour
       (a place in SIGNALS, or -1 for its own). By id. */
    flareAt: {},
    flarePower: {},
    flareTint: {},
    lastTint: Math.floor(Math.random() * SIGNALS.length),

    /* The scan. */
    scan: null, // { id, at, axis, centre, radius, tint }
    lastSweep: Math.floor(Math.random() * SWEEPS.length),

    /* The blueprint. What is on the far side of the wipe from its normal is
       drawn; the rest is solid. The wipe rests at one end or the other. */
    drawing: false,
    wipe: {
      normal: WIPES[0].clone(),
      place: -WIPE_REACH,
      from: -WIPE_REACH,
      to: -WIPE_REACH,
      at: -Infinity,
    },
    lastWipe: 0,

    /* The database bay. */
    plates: Array.from({ length: PLATES_TOTAL }, (_, n) => ({
      on: n < PLATES_FIRST,
      at: -Infinity, // when it was welded on
    })),
    platesOn: PLATES_FIRST,
    platesFirst: PLATES_FIRST,
    canWeld: BAY_STATUS === "building", // a bay not being built takes no plates
    jobs: [], // { drone, plate, phase, at, lasts, from, bend, to, owed }
    lastPlate: -1,
    fullAt: null, // when the last plate went on
    strippedAt: -Infinity, // when a plate last came off again
    stripping: false,
    sparks: [], // { spot, away, count }: asked for this frame

    /* A team's entry. */
    entry: null, // { run, at, tint, curve, step, upload }
    entries: 0,

    /* Called as things happen, so the page can show them. */
    onPlates: null, // (count)
    onDrawing: null, // (true or false)
    onEntry: null, // ({ run, step, done })

    /** A signal colour other than the last one, by its place in SIGNALS. */
    nextTint() {
      this.lastTint = another(SIGNALS.length, this.lastTint);
      return this.lastTint;
    },

    flare(id, power = 1, tint = -1) {
      this.flareAt[id] = this.time;
      this.flarePower[id] = power;
      this.flareTint[id] = tint;
    },

    /* ---------------- the scan ---------------- */

    /**
     * A part was clicked: a ring of light sweeps it, from a side it did not
     * come from last time.
     */
    scanPart(id) {
      const bounds = boundsOf(id);
      if (!bounds) return false;
      const tint = this.nextTint();
      this.flare(id, 1, tint);
      if (this.still) return true;

      this.lastSweep = another(SWEEPS.length, this.lastSweep);
      this.scan = { id, at: this.time, axis: SWEEPS[this.lastSweep], tint, ...bounds };
      return true;
    },

    /** How far along its axis the scan's ring is, from the part's middle. */
    scanPlace() {
      const { scan } = this;
      if (!scan) return 0;
      return lerp(-scan.radius, scan.radius, smooth((this.time - scan.at) / SCAN_TIME));
    },

    advanceScan() {
      if (this.scan && this.time - this.scan.at >= SCAN_TIME) this.scan = null;
    },

    /* ---------------- the blueprint ---------------- */

    /**
     * The drafting office was clicked: the station turns into its drawing,
     * or back, the change crossing it from a new side.
     */
    toggleDrawing() {
      const { wipe } = this;
      this.drawing = !this.drawing;

      // A wipe caught half way just turns round; one at rest sets off from
      // a new side.
      if (Math.abs(wipe.place) >= WIPE_REACH) {
        this.lastWipe = another(WIPES.length, this.lastWipe);
        wipe.normal.copy(WIPES[this.lastWipe]);
      }
      wipe.from = wipe.place;
      wipe.to = this.drawing ? WIPE_REACH : -WIPE_REACH;
      wipe.at = this.time;
      if (this.still) wipe.place = wipe.to;

      this.flare("office");
      this.onDrawing?.(this.drawing);
    },

    advanceWipe() {
      const { wipe } = this;
      if (wipe.place === wipe.to) return;
      const lasts = (WIPE_TIME * Math.abs(wipe.to - wipe.from)) / (2 * WIPE_REACH);
      const gone = lasts > 0 ? (this.time - wipe.at) / lasts : 1;
      wipe.place = gone >= 1 ? wipe.to : lerp(wipe.from, wipe.to, smooth(gone));
    },

    /** How much of the station is drawn: 0 for none of it, 1 for all. */
    drawnShare() {
      return (this.wipe.place + WIPE_REACH) / (2 * WIPE_REACH);
    },

    /** True when the blueprint has reached this point. */
    isDrawn(point) {
      return this.wipe.normal.dot(point) < this.wipe.place;
    },

    /* ---------------- welding ---------------- */

    /**
     * The database bay was clicked: a drone fetches a plate and welds it on,
     * somewhere away from the last one, by a path of its own. False when
     * every drone is out, or there is no plate left to fit.
     */
    weld() {
      if (!this.canWeld || this.stripping || this.jobs.length >= WELD_DRONES) return false;

      const taken = this.jobs.map((job) => job.plate);
      const open = this.plates
        .map((plate, n) => n)
        .filter((n) => !this.plates[n].on && !taken.includes(n));
      if (!open.length) return false;

      const apart = open.filter((n) => this.lastPlate < 0 || !platesTouch(n, this.lastPlate));
      const pool = apart.length ? apart : open;
      const plate = pool[Math.floor(Math.random() * pool.length)];
      this.lastPlate = plate;

      if (this.still) {
        // Nothing flies: the plate is simply on.
        this.fitPlate(plate);
        return true;
      }

      const busy = this.jobs.map((job) => job.drone);
      const drone = [...Array(WELD_DRONES).keys()].find((slot) => !busy.includes(slot));
      const from = new THREE.Vector3(
        DEPOT_SPOT[0] + (drone - 1) * 0.9,
        DEPOT_SPOT[1] + 0.7,
        DEPOT_SPOT[2],
      );
      const to = plateSpot(plate, new THREE.Vector3(), 0.85);
      const angle = plateAngle(plate);

      this.jobs.push({
        drone,
        plate,
        phase: "fetch",
        at: this.time,
        lasts: between(WELD_FETCH_TIME),
        from,
        to,
        bend: bendBetween(from, to),
        seam: plateSpot(plate, new THREE.Vector3(), 0.05), // where the sparks fly from
        away: new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)),
        owed: 0, // sparks not yet thrown
      });
      return true;
    },

    fitPlate(n) {
      const plate = this.plates[n];
      if (plate.on) return;
      plate.on = true;
      plate.at = this.time;
      this.platesOn += 1;
      this.flare("bay");
      this.onPlates?.(this.platesOn);
      if (this.platesOn === PLATES_TOTAL && PLATES_FIRST < PLATES_TOTAL) this.fullAt = this.time;
    },

    advanceJobs(dt) {
      for (const job of this.jobs) {
        const gone = (this.time - job.at) / job.lasts;

        if (job.phase === "weld") {
          job.owed += (SPARKS_PER_WELD / WELD_TIME) * dt;
          const count = Math.floor(job.owed);
          job.owed -= count;
          if (count > 0) this.sparks.push({ spot: job.seam, away: job.away, count });
        }
        if (gone < 1) continue;

        if (job.phase === "fetch") {
          job.phase = "weld";
          job.at = this.time;
          job.lasts = WELD_TIME;
        } else if (job.phase === "weld") {
          this.fitPlate(job.plate);
          job.phase = "return";
          job.at = this.time;
          job.lasts = WELD_RETURN_TIME;
          job.bend = bendBetween(job.to, job.from); // home by another way
        } else {
          job.done = true;
        }
      }
      if (this.jobs.some((job) => job.done)) this.jobs = this.jobs.filter((job) => !job.done);
    },

    /** Where a welding drone is, written into `target`. */
    jobPlace(job, target) {
      const s = smooth((this.time - job.at) / job.lasts);
      if (job.phase === "fetch") return bowed(job.from, job.bend, job.to, s, target);
      if (job.phase === "return") return bowed(job.to, job.bend, job.from, s, target);
      return target.copy(job.to);
    },

    /**
     * Once the bay is whole it stays so for a while, then the plates this
     * page added come off again, one at a time, back to where the real build
     * stands.
     */
    advancePlates() {
      if (this.fullAt === null || this.jobs.length) return;
      if (this.time - this.fullAt < FULL_HOLD_TIME) return;
      this.stripping = true;
      if (this.time - this.strippedAt < UNPLATE_EVERY && !this.still) return;

      const added = this.plates
        .map((plate, n) => n)
        .filter((n) => n >= PLATES_FIRST && this.plates[n].on);
      if (!added.length) {
        this.stripping = false;
        this.fullAt = null;
        this.lastPlate = -1;
        return;
      }
      const n = added[Math.floor(Math.random() * added.length)];
      this.plates[n].on = false;
      this.platesOn -= 1;
      this.strippedAt = this.time;
      this.onPlates?.(this.platesOn);
    },

    /* ---------------- a team's entry ---------------- */

    /**
     * A docking port was clicked: a team's entry sets off from the
     * participants' port and goes through the station, by a route a little
     * unlike the last. False if one is already on its way.
     */
    followEntry() {
      if (this.entry) return false;
      const run = ++this.entries;
      const tint = this.nextTint();

      if (this.still) {
        // Nothing travels: every step is simply done.
        ENTRY_STEPS.forEach((step) => {
          this.flare(STEP_PLACE[step.id], 1, tint);
          this.flare(`port-${step.role}`, 1, tint);
        });
        this.flare("cargo", 1, tint);
        this.onEntry?.({ run, step: ENTRY_STEPS.length - 1, done: true });
        return true;
      }

      const port = portIndex("participants");
      const mouth = portSpot(port, 1);
      const foot = portSpot(port, 0);
      const shell = new THREE.Vector3(...SHELL_SPOT);
      // A point inside the hub, off its middle, so no two trips match.
      const inHub = () =>
        new THREE.Vector3().randomDirection().multiplyScalar(between([0.2, ENTRY_WANDER]) * HUB_RADIUS * 0.5);
      const stray = (point) =>
        point.clone().add(new THREE.Vector3().randomDirection().multiplyScalar(ENTRY_WANDER * 0.35));

      const stops = [
        mouth,
        foot,
        stray(shell), // register
        inHub(),
        socketSpot(socketNamed("teams")), // form a team
        inHub(),
        socketSpot(socketNamed("submissions")), // submit
        inHub(), // screened
        socketSpot(socketNamed("judging")), // judged
        inHub(),
        stray(shell),
        foot.clone(),
        mouth.clone(), // results
      ];

      this.entry = {
        run,
        at: this.time,
        tint,
        curve: new THREE.CatmullRomCurve3(stops, false, "catmullrom", 0.4),
        mouth,
        step: -1,
        upload: null, // { at, from, bend, to }: the files, on their way to the cargo dock
        uploaded: false,
      };
      this.flare(`port-${ROLES[port].id}`, 1, tint);
      return true;
    },

    /** How many stops of its route an entry has passed `back` seconds ago. */
    entryStops(back = 0) {
      const { entry } = this;
      if (!entry) return 0;
      const share = clamp((this.time - back - entry.at) / ENTRY_TIME, 0, 1) * LAST_STOP;
      const stop = Math.min(Math.floor(share), LAST_STOP - 1);
      // It slows into each stop and away from it, so it is seen to call there.
      return stop + smooth(share - stop);
    },

    /** Where an entry's light was `back` seconds ago, written into `target`. */
    entryPlace(target, back = 0) {
      return this.entry.curve.getPoint(this.entryStops(back) / LAST_STOP, target);
    },

    /** How bright an entry's light is: it goes out once it is home. */
    entryPower() {
      const { entry } = this;
      if (!entry) return 0;
      const over = this.time - entry.at - ENTRY_TIME;
      return over <= 0 ? Math.min(1, (this.time - entry.at) * 3) : Math.max(0, 1 - over / ENTRY_FADE);
    },

    /**
     * Where the files were `back` seconds ago on their way to the cargo
     * dock, written into `target`. Null when none are on their way.
     */
    uploadPlace(target, back = 0) {
      const upload = this.entry?.upload;
      if (!upload) return null;
      const s = (this.time - back - upload.at) / UPLOAD_TIME;
      if (s >= 1 || s < 0) return null;
      return bowed(upload.from, upload.bend, upload.to, smooth(s), target);
    },

    advanceEntry() {
      const { entry } = this;
      if (!entry) return;
      const stops = this.entryStops() + 0.02;

      // Each step is done as the light reaches its stop.
      while (
        entry.step + 1 < ENTRY_STEPS.length &&
        stops >= STEP_STOP[ENTRY_STEPS[entry.step + 1].id]
      ) {
        entry.step += 1;
        const step = ENTRY_STEPS[entry.step];
        this.flare(STEP_PLACE[step.id], 1, entry.tint);
        this.flare(`port-${step.role}`, 1, entry.tint);
        this.onEntry?.({ run: entry.run, step: entry.step, done: false });

        if (step.id === "submit") {
          // The files do not go through the API: they leave the port for
          // the cargo dock by themselves.
          const to = new THREE.Vector3(...CARGO_SPOT);
          const bend = new THREE.Vector3().lerpVectors(entry.mouth, to, 0.5);
          bend.y -= between([1.5, 4]);
          bend.z += between([1, 5]);
          entry.upload = { at: this.time, from: entry.mouth, bend, to };
        }
      }

      if (entry.upload && !entry.uploaded && this.time - entry.upload.at >= UPLOAD_TIME) {
        entry.uploaded = true;
        this.flare("cargo", 1, entry.tint);
      }

      if (this.time - entry.at >= ENTRY_TIME + ENTRY_FADE) {
        this.onEntry?.({ run: entry.run, step: ENTRY_STEPS.length - 1, done: true });
        this.entry = null;
      }
    },

    /* ---------------- every frame ---------------- */

    /** Moves everything on by `dt` seconds. */
    advance(dt) {
      this.time += dt;
      this.sparks.length = 0;
      this.advanceScan();
      this.advanceWipe();
      this.advanceJobs(dt);
      this.advancePlates();
      this.advanceEntry();
    },
  };

  return yard;
}
