// src/planets/hsi-website/networkState.js
// What the things on the map tell one another: where ripples are spreading,
// which pulses are on which arcs, how far a launch has got, which lights
// have just flared. It changes every frame and is read every frame, so it
// is a plain object kept out of React's state.
import * as THREE from "three";

import { CAMPUSES, HUB } from "./campuses";
import {
  ARC_BOW,
  ARC_BOW_TIME,
  ARC_LIFT,
  ARC_MAX_LIFT,
  ARC_MIN_LIFT,
  FLARE_TIME,
  LAUNCH_MIN_TURN,
  LAUNCH_SPEED,
  LAUNCH_TRAIL,
  MODE_TIME,
  PICK_RIPPLE_REACH,
  PULSE_MIN_TIME,
  PULSE_SPEED,
  RIPPLE_FLICKER,
  RIPPLE_HURRY,
  RIPPLE_HURRY_TIME,
  RIPPLE_REACH,
  RIPPLE_SLOTS,
  RIPPLE_SPEED,
  RIPPLE_WIDTH,
  SIGNALS,
} from "./tuning";
import { MAP_BOUNDS } from "./usShape";

/** A number between the two of a [least, most] pair. */
export function between([least, most]) {
  return least + Math.random() * (most - least);
}

/**
 * A new direction: anywhere round the compass, except within `least` radians
 * of the last one.
 */
function turnedFrom(last, least) {
  return last + least + Math.random() * (Math.PI * 2 - 2 * least);
}

/* The signal colours, ready for a shader: one list as they show on the dark
   ground and one as they show on the light. */
export const SIGNAL_DARK = SIGNALS.map((signal) => new THREE.Color(signal.dark));
export const SIGNAL_LIGHT = SIGNALS.map((signal) => new THREE.Color(signal.light));

/** Colour `tint` of the signals as it shows now, written into `target`. */
export function signalColor(target, tint, blend) {
  return target.lerpColors(SIGNAL_DARK[tint], SIGNAL_LIGHT[tint], blend);
}

/* An arc runs from the hub (t = 0) to its campus (t = 1), rising between
   them and bowing to one side. */

/** How high an arc of this length rises. */
function liftFor(length) {
  return THREE.MathUtils.clamp(length * ARC_LIFT, ARC_MIN_LIFT, ARC_MAX_LIFT);
}

function createArc(campus) {
  const length = Math.hypot(campus.x - HUB.x, campus.z - HUB.z);
  const side = Math.random() < 0.5 ? -1 : 1;
  const bow = side * between(ARC_BOW);
  return {
    from: new THREE.Vector3(HUB.x, 0, HUB.z),
    to: new THREE.Vector3(campus.x, 0, campus.z),
    control: new THREE.Vector3(), // the point the arc bends toward
    length,
    lift: liftFor(length),
    bow, // how far it bows now, as a share of its length; the sign is the side
    bowFrom: bow,
    bowTo: bow,
    bowAt: -Infinity, // when it was last told to bow afresh
  };
}

/** Works out an arc's bend from its bow, into arc.control. */
export function bendArc(arc) {
  const dx = arc.to.x - arc.from.x;
  const dz = arc.to.z - arc.from.z;
  // Level, and square to the line from the hub to the campus.
  const sideX = -dz / (arc.length || 1);
  const sideZ = dx / (arc.length || 1);
  arc.control.set(
    (arc.from.x + arc.to.x) / 2 + sideX * arc.bow * arc.length,
    // Twice the height the arc should reach: a curve of this kind passes
    // half way up to the point it bends toward.
    arc.lift * 2,
    (arc.from.z + arc.to.z) / 2 + sideZ * arc.bow * arc.length,
  );
  return arc.control;
}

/** The point a share `t` of the way along an arc, written into `target`. */
export function pointOnArc(arc, t, target) {
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return target.set(
    a * arc.from.x + b * arc.control.x + c * arc.to.x,
    a * arc.from.y + b * arc.control.y + c * arc.to.y,
    a * arc.from.z + b * arc.control.z + c * arc.to.z,
  );
}

const head = new THREE.Vector3(); // scratch

export function createNetwork() {
  const network = {
    time: 0, // seconds the map has been moving
    blend: 0, // 0 on the dark ground, 1 on the light, and between as it turns
    still: false, // true when motion is to be kept down

    arcs: CAMPUSES.map(createArc),
    ripples: [], // { x, z, at, tint, speed, reach, touched }
    pulses: [], // { arc, t, toward, tint, hurriedAt, answer }
    launch: null, // { at, kind, dirX, dirZ, start, end, tint, reached }
    launches: 0,

    // When each campus last flared and how hard; the hub's are kept apart.
    flareAt: CAMPUSES.map(() => -Infinity),
    flarePower: CAMPUSES.map(() => 0),
    hubFlareAt: -Infinity,
    hubFlarePower: 0,

    // The last colour and heading used, so the next differ.
    lastTint: Math.floor(Math.random() * SIGNALS.length),
    lastHeading: Math.random() * Math.PI * 2,

    // Called with how many campuses a launch has reached, each time one more is.
    onReach: null,

    /** A signal colour other than the last one. */
    nextTint() {
      const step = 1 + Math.floor(Math.random() * (SIGNALS.length - 1));
      this.lastTint = (this.lastTint + step) % SIGNALS.length;
      return this.lastTint;
    },

    flare(index, power = 1) {
      // A faint flare does not cut a strong one short.
      if (power < this.flareStrength(index)) return;
      this.flareAt[index] = this.time;
      this.flarePower[index] = power;
    },

    flareHub(power = 1) {
      if (power < this.hubFlareStrength()) return;
      this.hubFlareAt = this.time;
      this.hubFlarePower = power;
    },

    /** How flared a campus is now: its power at first, falling to 0. */
    flareStrength(index) {
      const age = this.time - this.flareAt[index];
      if (age < 0 || age > FLARE_TIME) return 0;
      return this.flarePower[index] * (1 - age / FLARE_TIME) ** 2;
    },

    hubFlareStrength() {
      const age = this.time - this.hubFlareAt;
      if (age < 0 || age > FLARE_TIME) return 0;
      return this.hubFlarePower * (1 - age / FLARE_TIME) ** 2;
    },

    /**
     * A ripple of lit dots from a point of the map. With motion kept down
     * it does not spread: a patch of dots lights up and fades where it is.
     */
    ripple(x, z, { tint = this.nextTint(), reach = between(RIPPLE_REACH) } = {}) {
      this.ripples.push({
        x,
        z,
        at: this.time,
        tint,
        // A still one lasts a second: its "speed" only times its fading.
        speed: this.still ? reach : between(RIPPLE_SPEED),
        reach,
        touched: new Set(),
      });
      if (this.ripples.length > RIPPLE_SLOTS) this.ripples.shift();
    },

    /** A pulse along an arc: toward the campus (1) or toward the hub (-1). */
    pulse(arc, toward, tint, answer = false) {
      this.pulses.push({
        arc,
        t: toward > 0 ? 0 : 1,
        toward,
        tint,
        hurriedAt: -Infinity,
        answer,
      });
    },

    /**
     * A campus was clicked: it flares, its arc bows afresh to the other
     * side, a pulse runs down it to the hub, which answers, and a small
     * ripple spreads under it, all in a colour of their own.
     */
    pick(index) {
      const tint = this.nextTint();
      const arc = this.arcs[index];
      const campus = CAMPUSES[index];

      this.flare(index, 1);
      arc.bowFrom = arc.bow;
      arc.bowTo = -Math.sign(arc.bow || 1) * between(ARC_BOW);
      arc.bowAt = this.time;

      this.ripple(campus.x, campus.z, { tint, reach: PICK_RIPPLE_REACH });
      if (this.still) {
        this.flareHub(0.7); // nothing travels: both ends simply light
      } else {
        this.pulse(index, -1, tint, true);
      }
      return tint;
    },

    /**
     * The hub was clicked: a wave crosses the map, and each campus it
     * reaches lights up and sends a pulse home. One launch goes out from the
     * hub as a ring, the next sweeps across from a new side, and so on.
     */
    launchChallenge() {
      const tint = this.nextTint();
      const ring = this.launches % 2 === 0;
      this.launches += 1;
      this.flareHub(1.4);

      let dirX = 0;
      let dirZ = 0;
      let start = 0;
      let end = 0;
      if (ring) {
        // Far enough to pass the farthest corner of the country.
        end = Math.max(
          ...[MAP_BOUNDS.minX, MAP_BOUNDS.maxX].flatMap((x) =>
            [MAP_BOUNDS.minZ, MAP_BOUNDS.maxZ].map((z) => Math.hypot(x - HUB.x, z - HUB.z)),
          ),
        );
      } else {
        this.lastHeading = turnedFrom(this.lastHeading, LAUNCH_MIN_TURN);
        dirX = Math.cos(this.lastHeading);
        dirZ = Math.sin(this.lastHeading);
        // From the edge of the country it comes in over to the one it leaves by.
        const along = [MAP_BOUNDS.minX, MAP_BOUNDS.maxX].flatMap((x) =>
          [MAP_BOUNDS.minZ, MAP_BOUNDS.maxZ].map((z) => x * dirX + z * dirZ),
        );
        start = Math.min(...along);
        end = Math.max(...along);
      }

      this.launch = {
        at: this.time,
        kind: ring ? "ring" : "sweep",
        dirX,
        dirZ,
        start,
        end: end + LAUNCH_TRAIL,
        tint,
        reached: new Set(),
      };
      this.onReach?.(0);

      if (this.still) {
        // Nothing travels: every light simply comes on.
        CAMPUSES.forEach((_, index) => {
          this.flare(index, 1);
          this.launch.reached.add(index);
        });
        this.onReach?.(CAMPUSES.length);
      }
      return this.launch;
    },

    /** How far the launch's front has got, in the launch's own measure. */
    launchFront() {
      if (!this.launch) return 0;
      return this.launch.start + (this.time - this.launch.at) * LAUNCH_SPEED;
    },

    /** Where a point stands against the launch: under 0 once the front has passed it. */
    aheadOfLaunch(x, z) {
      const { launch } = this;
      const where =
        launch.kind === "ring"
          ? Math.hypot(x - HUB.x, z - HUB.z)
          : x * launch.dirX + z * launch.dirZ;
      return where - this.launchFront();
    },

    /** Moves everything on by `dt` seconds. */
    advance(dt) {
      this.time += dt;
      const { time } = this;

      // Each arc settles into its bow.
      for (const arc of this.arcs) {
        const settled = Math.min(1, (time - arc.bowAt) / ARC_BOW_TIME);
        const eased = settled * settled * (3 - 2 * settled);
        arc.bow = arc.bowFrom + (arc.bowTo - arc.bowFrom) * eased;
        bendArc(arc);
      }

      // The launch lights each campus as its front arrives.
      if (this.launch && !this.still) {
        const { launch } = this;
        CAMPUSES.forEach((campus, index) => {
          if (launch.reached.has(index)) return;
          if (this.aheadOfLaunch(campus.x, campus.z) > 0) return;
          launch.reached.add(index);
          this.flare(index, 1);
          this.pulse(index, -1, launch.tint);
          this.onReach?.(launch.reached.size);
        });
        if (this.launchFront() > launch.end) this.launch = null;
      } else if (this.launch && time - this.launch.at > 2) {
        this.launch = null;
      }

      // Ripples: each flickers the lights it passes, once.
      this.ripples = this.ripples.filter(
        (ripple) => (time - ripple.at) * ripple.speed < ripple.reach,
      );
      for (const ripple of this.ripples) {
        const radius = (time - ripple.at) * ripple.speed;
        const fade = 1 - radius / ripple.reach;
        CAMPUSES.forEach((campus, index) => {
          if (ripple.touched.has(index)) return;
          if (Math.hypot(campus.x - ripple.x, campus.z - ripple.z) > radius) return;
          ripple.touched.add(index);
          this.flare(index, RIPPLE_FLICKER * fade);
        });
        if (!ripple.touched.has("hub") && Math.hypot(HUB.x - ripple.x, HUB.z - ripple.z) <= radius) {
          ripple.touched.add("hub");
          this.flareHub(RIPPLE_FLICKER * fade);
        }
      }

      // Pulses run along their arcs, faster for a while after a ripple has
      // crossed them.
      const arrived = [];
      for (const pulse of this.pulses) {
        const arc = this.arcs[pulse.arc];
        pointOnArc(arc, pulse.t, head);
        for (const ripple of this.ripples) {
          const radius = (time - ripple.at) * ripple.speed;
          const off = Math.hypot(head.x - ripple.x, head.z - ripple.z) - radius;
          if (Math.abs(off) < RIPPLE_WIDTH) pulse.hurriedAt = time;
        }
        const hurry =
          1 + (RIPPLE_HURRY - 1) * Math.max(0, 1 - (time - pulse.hurriedAt) / RIPPLE_HURRY_TIME);
        const pace = Math.min(PULSE_SPEED / (arc.length || 1), 1 / PULSE_MIN_TIME);
        pulse.t += pulse.toward * pace * hurry * dt;
        if (pulse.t <= 0 || pulse.t >= 1) arrived.push(pulse);
      }
      if (arrived.length) {
        this.pulses = this.pulses.filter((pulse) => !arrived.includes(pulse));
        for (const pulse of arrived) {
          if (pulse.toward > 0) {
            this.flare(pulse.arc, 0.9);
          } else {
            this.flareHub(0.7);
            // The hub answers a campus that called it.
            if (pulse.answer) this.pulse(pulse.arc, 1, pulse.tint);
          }
        }
      }
    },

    /** Turns the scene a little further toward the dark ground or the light. */
    turn(light, dt) {
      const step = dt / MODE_TIME;
      this.blend = THREE.MathUtils.clamp(this.blend + (light ? step : -step), 0, 1);
    },
  };

  network.arcs.forEach(bendArc);
  return network;
}
