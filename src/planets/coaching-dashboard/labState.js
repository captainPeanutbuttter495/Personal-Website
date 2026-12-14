// src/planets/coaching-dashboard/labState.js
// What the things in the scene tell one another: how hard the heart is
// working, where the ball is, how far a scan has got, which readings are on
// their way down the data path, what the core is doing. It changes every
// frame and is read every frame, so it is a plain object kept out of React's
// state. Everything here is simulated.
import * as THREE from "three";

import { SENSOR, SENSOR_SPOTS } from "./athleteShape";
import { composeNote } from "./notes";
import { MOVES, MOVE_NAMES, jumpHeight } from "./poses";
import { LINK, LINKS, linkOnwardFrom } from "./stations";
import {
  ATHLETE_HOME,
  ATHLETE_HOME_DRIFT,
  BALL_RADIUS,
  BALL_REST,
  BALL_REST_ACROSS,
  BOUNCE_TIME,
  BPM_FALL,
  BPM_RISE,
  COURT_LENGTH,
  COURT_WIDTH,
  DAYS_AT_START,
  DAYS_IN_WINDOW,
  DAYS_NEEDED,
  EFFORT_REST,
  GATHER_TIME,
  LANDING_MIN_GAP,
  MARKS_KEPT,
  MAX_BPM,
  MAX_BREATHS,
  MOVE_EFFORT,
  NET_CLEARANCE,
  NET_TOP,
  PACKET_MIN_TIME,
  PACKET_SPEED,
  REFORM_TIME,
  REST_BPM,
  REST_BREATHS,
  RETURN_TIME,
  RIBBON_LAP_TIME,
  RIPPLE_REACH,
  RIPPLE_SLOTS,
  RIPPLE_SPEED,
  NIGHT_LAPS,
  SCAN_TIME,
  SERVE_TIME,
  SIGNALS,
  THINK_TIME,
} from "./tuning";
import { VITALS, beatStrength } from "./vitals";

const { clamp, lerp } = THREE.MathUtils;

/** A number between the two of a [least, most] pair. */
export function between([least, most]) {
  return least + Math.random() * (most - least);
}

/** One of `count` things, by number, never the one picked `last`. */
function another(count, last) {
  if (count < 2) return 0;
  return (last + 1 + Math.floor(Math.random() * (count - 1))) % count;
}

function smooth(share) {
  const t = clamp(share, 0, 1);
  return t * t * (3 - 2 * t);
}

/* The ways a scan can sweep the athlete: which way it faces (0 along the
   court, 1 up, 2 across) and where it starts and ends, measured from the
   spot under the athlete's hips. */
export const SCANS = [
  { axis: 1, from: -0.05, to: 2.25 }, // feet to head
  { axis: 1, from: 2.25, to: -0.05 }, // head to feet
  { axis: 2, from: -0.75, to: 0.75 }, // left to right
  { axis: 2, from: 0.75, to: -0.75 },
  { axis: 0, from: 0.85, to: -0.6 }, // front to back
  { axis: 0, from: -0.6, to: 0.85 },
];

/* How high each answer sends the ball: the least it rises over the straight
   line of its flight, on its way to the athlete and on its way back. */
const SERVE_LIFT = { spike: [2, 2.7], block: [0.7, 1], dig: [1.6, 2.2] };
const RETURN_LIFT = { spike: [0.3, 0.45], block: [0.3, 0.4], dig: [3.2, 4.3] };
// Where a shot can land beyond the net, by answer: [nearest, farthest].
const LANDING_DEPTH = { spike: [3, 8.3], block: [0.8, 3], dig: [2.5, 8] };

/**
 * How high a flight has to rise over its straight line to clear the net, and
 * no less than `least`.
 */
function liftToClear(from, to, least) {
  const share = from.x / (from.x - to.x); // where along it the net is crossed
  if (!(share > 0.02 && share < 0.98)) return least;
  const line = from.y + (to.y - from.y) * share;
  const needed = NET_TOP + NET_CLEARANCE - line;
  return Math.max(least, needed / (4 * share * (1 - share)));
}

/** Where a flight is a share `s` of the way along, written into `target`. */
function flight(from, to, lift, s, target) {
  target.lerpVectors(from, to, s);
  target.y += 4 * lift * s * (1 - s);
  return target;
}

export function createLab() {
  const restBall = new THREE.Vector3(BALL_REST[0], BALL_REST[1], 0.8);

  const lab = {
    time: 0, // seconds the scene has been moving
    still: false, // true when motion is to be kept down

    /* The body. */
    effort: 0, // 0 at rest, 1 flat out
    bpm: REST_BPM,
    breaths: REST_BREATHS,
    heartPhase: 0.7, // whole beats so far, and how far through this one
    breathPhase: 0,
    nightPhase: 0, // how far through the sample night the sleep trace is
    beat: 0, // how hard the heart is beating this instant, 0 to 1
    beatAt: -Infinity, // when the last beat began
    peakBpm: REST_BPM,
    peakBreaths: REST_BREATHS,
    rallies: 0,

    /* The scoreboard. */
    vital: 0, // which of VITALS is shown
    sweep: 1, // which way the trace runs round the court: 1 or -1
    boardAt: -Infinity, // when it was last clicked

    /* The athlete: where its hips are over, and how high its feet are. */
    athlete: {
      x: ATHLETE_HOME[0],
      y: 0,
      z: ATHLETE_HOME[1],
      fromX: ATHLETE_HOME[0],
      fromZ: ATHLETE_HOME[1],
      toX: ATHLETE_HOME[0],
      toZ: ATHLETE_HOME[1],
      movedAt: -Infinity,
      moveFor: 1,
    },

    /* The ball and the rally. */
    ball: restBall.clone(),
    ballRest: restBall,
    ballAlpha: 1, // 0 while it is gone, between a bounce and its return
    rally: null, // { move, at, contactAt, landAt, bounceEnd, endAt, ... }
    contactAt: -Infinity, // when the ball was last met
    lastMove: Math.floor(Math.random() * MOVE_NAMES.length),
    lastLanding: new THREE.Vector3(5, 0, 0),
    ripples: [], // { x, z, at, reach, tint }
    marks: [], // { x, z, at }: where shots have landed

    /* The scan. */
    scan: null, // { kind, at, tint, passed }
    lastScan: Math.floor(Math.random() * SCANS.length),
    sensorAt: SENSOR_SPOTS.map(() => -Infinity), // when each sensor last lit

    /* The data path. */
    packets: [], // { link, t, toward, tint, kind, wait }
    linkLength: LINKS.map(() => 6), // kept up to date by the scene
    stationAt: {}, // when each station last flared, by id
    stationPower: {},
    days: DAYS_AT_START, // days of the week's window with data

    /* The core. */
    claude: {
      phase: "idle", // "gather", "think" or "write" while it works
      at: -Infinity,
      thinkFor: 1,
      asked: 0, // how many times it has been clicked
      refusedAt: -Infinity, // when it last had too little data to write
    },
    notesWritten: 0,
    lastPhrase: {},

    lastTint: Math.floor(Math.random() * SIGNALS.length),

    /* Called as things happen, so the page can show them. */
    onNote: null, // (note)
    onDays: null, // (days)
    onVital: null, // (index)

    /** A signal colour other than the last one, by its place in SIGNALS. */
    nextTint() {
      this.lastTint = another(SIGNALS.length, this.lastTint);
      return this.lastTint;
    },

    ripple(x, z, tint = this.nextTint(), reach = between(RIPPLE_REACH)) {
      this.ripples.push({ x, z, at: this.time, reach, tint });
      if (this.ripples.length > RIPPLE_SLOTS) this.ripples.shift();
    },

    flareStation(id, power = 1) {
      this.stationAt[id] = this.time;
      this.stationPower[id] = power;
    },

    /* ---------------- the rally ---------------- */

    /** The ball is met: the body pays for it and its sensors feel it. */
    meetBall(move) {
      this.effort = Math.min(1.15, this.effort + MOVE_EFFORT[move]);
      this.contactAt = this.time;
      this.rallies += 1;
      this.sensorAt[SENSOR.motion] = this.time;
    },

    /** A shot lands: the floor ripples there and keeps a mark. */
    landBall(spot) {
      this.ripple(spot.x, spot.z);
      this.marks.push({ x: spot.x, z: spot.z, at: this.time });
      if (this.marks.length > MARKS_KEPT) this.marks.shift();
      this.lastLanding.copy(spot);
    },

    /** Somewhere beyond the net, not close to where the last shot landed. */
    pickLanding(move) {
      const spot = new THREE.Vector3();
      const across = COURT_WIDTH / 2 - 0.6;
      for (let tries = 0; tries < 12; tries++) {
        spot.set(between(LANDING_DEPTH[move]), BALL_RADIUS, between([-across, across]));
        if (spot.distanceTo(this.lastLanding) >= LANDING_MIN_GAP) break;
      }
      return spot;
    },

    /**
     * The ball was clicked: it comes over the net and the athlete answers
     * with a spike, a block or a dig, never the one before, and sends it
     * back to a new spot. False if a rally is already going.
     */
    serve() {
      if (this.rally || this.ballAlpha < 1) return false;

      this.lastMove = another(MOVE_NAMES.length, this.lastMove);
      const move = MOVE_NAMES[this.lastMove];
      const { contact, jump } = MOVES[move];
      const landing = this.pickLanding(move);

      if (this.still) {
        // Nothing flies: the rally simply counts, and its mark appears.
        this.meetBall(move);
        this.landBall(landing);
        return true;
      }

      const across = between([-3, 3]);
      const meet = new THREE.Vector3(
        move === "spike" ? between([-1.7, -1]) : move === "block" ? -0.42 : between([-6.2, -4.2]),
        contact[1] + jump,
        across,
      );
      const from = this.ball.clone();
      // After its bounce the ball runs on a little the way it was going.
      const onward = landing.clone().sub(meet).setY(0).normalize().multiplyScalar(1.3);
      const at = this.time;
      const contactAt = at + SERVE_TIME[move];
      const landAt = contactAt + RETURN_TIME[move];

      this.rally = {
        move,
        at,
        contactAt,
        landAt,
        bounceEnd: landAt + BOUNCE_TIME,
        endAt: landAt + BOUNCE_TIME + REFORM_TIME,
        from,
        meet,
        landing,
        bounceTo: landing.clone().add(onward),
        serveLift: liftToClear(from, meet, between(SERVE_LIFT[move])),
        returnLift: liftToClear(meet, landing, between(RETURN_LIFT[move])),
        met: false,
        landed: false,
        headedHome: false,
      };

      // The athlete goes to stand where the ball can be met, and gets there
      // with a moment to spare.
      this.moveAthlete(
        clamp(meet.x - contact[0], -COURT_LENGTH / 2 + 0.6, -0.55),
        meet.z - contact[2],
        Math.max(0.3, SERVE_TIME[move] - 0.4),
      );
      // Where the ball will next wait.
      this.ballRest.z = between([-BALL_REST_ACROSS, BALL_REST_ACROSS]);
      return true;
    },

    moveAthlete(x, z, seconds) {
      const { athlete } = this;
      athlete.fromX = athlete.x;
      athlete.fromZ = athlete.z;
      athlete.toX = x;
      athlete.toZ = z;
      athlete.movedAt = this.time;
      athlete.moveFor = seconds;
    },

    advanceRally() {
      const { rally, time, ball } = this;
      const hover = this.still ? 0 : 0.1 * Math.sin(time * 1.5);

      if (!rally) {
        ball.copy(this.ballRest);
        ball.y += hover;
        this.ballAlpha = 1;
        this.athlete.y = 0;
        return;
      }

      if (!rally.met && time >= rally.contactAt) {
        rally.met = true;
        this.meetBall(rally.move);
      }
      if (!rally.landed && time >= rally.landAt) {
        rally.landed = true;
        this.landBall(rally.landing);
      }
      // Once the ball is on its way back the athlete returns, to a spot a
      // little way from where it last waited.
      if (!rally.headedHome && time >= rally.contactAt + 0.75) {
        rally.headedHome = true;
        this.moveAthlete(
          ATHLETE_HOME[0] + between([-ATHLETE_HOME_DRIFT, ATHLETE_HOME_DRIFT]),
          ATHLETE_HOME[1] + between([-ATHLETE_HOME_DRIFT, ATHLETE_HOME_DRIFT]) * 1.6,
          1.3,
        );
      }

      this.athlete.y = jumpHeight(rally.move, time - rally.contactAt);
      this.ballAlpha = 1;

      if (time < rally.contactAt) {
        const s = (time - rally.at) / (rally.contactAt - rally.at);
        flight(rally.from, rally.meet, rally.serveLift, s, ball);
      } else if (time < rally.landAt) {
        const s = (time - rally.contactAt) / (rally.landAt - rally.contactAt);
        flight(rally.meet, rally.landing, rally.returnLift, s, ball);
      } else if (time < rally.bounceEnd) {
        const s = (time - rally.landAt) / BOUNCE_TIME;
        flight(rally.landing, rally.bounceTo, 0.5, s, ball);
        this.ballAlpha = 1 - s * s;
      } else if (time < rally.endAt) {
        // It comes back to its place out of nothing.
        ball.copy(this.ballRest);
        ball.y += hover;
        this.ballAlpha = smooth((time - rally.bounceEnd) / REFORM_TIME);
      } else {
        this.rally = null;
        ball.copy(this.ballRest);
        ball.y += hover;
      }
    },

    /* ---------------- the scan ---------------- */

    /**
     * The athlete was clicked: a plane sweeps the body from a new side, each
     * sensor lights as it passes, and a day's reading sets off down the data
     * path. False if a scan is already going.
     */
    scanAthlete() {
      if (this.scan) return false;
      this.lastScan = another(SCANS.length, this.lastScan);
      const tint = this.nextTint();

      if (this.still) {
        // Nothing sweeps or travels: the sensors and the stations light
        // where they are, and the day is counted.
        this.sensorAt.fill(this.time);
        ["wearables", "phone", "store", "dashboard"].forEach((id) => this.flareStation(id));
        this.addDay();
        return true;
      }

      this.scan = {
        kind: this.lastScan,
        at: this.time,
        tint,
        passed: SENSOR_SPOTS.map(() => false),
      };
      return true;
    },

    /** How far the scan has got: where its plane is, on its own axis. */
    scanPlace() {
      const { scan } = this;
      if (!scan) return 0;
      const { from, to } = SCANS[scan.kind];
      return lerp(from, to, smooth((this.time - scan.at) / SCAN_TIME));
    },

    advanceScan() {
      const { scan } = this;
      if (!scan) return;
      const { axis, from, to } = SCANS[scan.kind];
      const place = this.scanPlace();

      SENSOR_SPOTS.forEach((spot, i) => {
        if (scan.passed[i]) return;
        const reached = to > from ? place >= spot[axis] : place <= spot[axis];
        if (!reached) return;
        scan.passed[i] = true;
        this.sensorAt[i] = this.time;
      });

      if (this.time - scan.at >= SCAN_TIME) {
        this.scan = null;
        this.flareStation("wearables");
        this.packet(LINK.wearablesPhone, 1, scan.tint, "reading");
      }
    },

    /* ---------------- the data path ---------------- */

    /**
     * Something sets off along a link: toward its far end (1) or back to its
     * near one (-1), after `wait` seconds.
     */
    packet(link, toward, tint, kind, wait = 0) {
      this.packets.push({ link, t: toward > 0 ? 0 : 1, toward, tint, kind, wait });
    },

    addDay() {
      this.days = Math.min(DAYS_IN_WINDOW, this.days + 1);
      this.onDays?.(this.days);
    },

    /** A packet has reached the end of its link. */
    arrive(packet) {
      const link = LINKS[packet.link];
      const station = packet.toward > 0 ? link.to : link.from;
      this.flareStation(station, packet.kind === "ask" ? 0.6 : 1);

      if (packet.kind === "reading") {
        if (station === "dashboard") {
          this.addDay();
          return;
        }
        const onward = linkOnwardFrom(station);
        if (onward >= 0) this.packet(onward, 1, packet.tint, "reading");
      } else if (packet.kind === "reply") {
        this.deliverNote();
      }
    },

    /**
     * A station was clicked: it lights, and a pulse runs on to the next one
     * (from the core, back to the dashboard). A planned station only lights.
     */
    nudge(id) {
      this.flareStation(id);
      if (this.still) return;
      const tint = this.nextTint();
      if (id === "claude") {
        this.packet(LINK.dashboardClaude, -1, tint, "nudge");
        return;
      }
      const onward = linkOnwardFrom(id);
      if (onward >= 0) this.packet(onward, 1, tint, "nudge");
    },

    advancePackets(dt) {
      if (!this.packets.length) return;
      const arrived = [];
      for (const packet of this.packets) {
        if (packet.wait > 0) {
          packet.wait -= dt;
          continue;
        }
        const length = this.linkLength[packet.link] || 1;
        const pace = Math.min(PACKET_SPEED / length, 1 / PACKET_MIN_TIME);
        packet.t += packet.toward * pace * dt;
        if (packet.t <= 0 || packet.t >= 1) arrived.push(packet);
      }
      if (!arrived.length) return;
      this.packets = this.packets.filter((packet) => !arrived.includes(packet));
      arrived.forEach((packet) => this.arrive(packet));
    },

    /* ---------------- the core ---------------- */

    /**
     * The core was clicked. With enough days of data the readings run in,
     * it thinks, and a note comes back to the dashboard. With too few it is
     * not asked at all, as in the real dashboard: the gate there turns the
     * request away. False if it is already working.
     */
    askClaude() {
      const { claude } = this;
      if (claude.phase !== "idle") return false;
      claude.asked += 1;

      if (this.days < DAYS_NEEDED) {
        claude.refusedAt = this.time;
        this.flareStation("dashboard");
        this.onNote?.(composeNote(this));
        return true;
      }

      claude.at = this.time;
      claude.thinkFor = between(THINK_TIME);
      if (this.still) {
        claude.phase = "write";
        this.flareStation("claude");
        this.deliverNote();
        return true;
      }

      claude.phase = "gather";
      const tint = this.nextTint();
      this.flareStation("store", 0.6);
      this.packet(LINK.storeDashboard, 1, tint, "ask");
      [0.3, 0.55, 0.8].forEach((wait) =>
        this.packet(LINK.dashboardClaude, 1, tint, "ask", wait),
      );
      return true;
    },

    deliverNote() {
      this.claude.phase = "idle";
      this.flareStation("dashboard", 1.3);
      this.onNote?.(composeNote(this));
    },

    advanceClaude() {
      const { claude, time } = this;
      if (claude.phase === "gather" && time - claude.at >= GATHER_TIME) {
        claude.phase = "think";
      } else if (claude.phase === "think" && time - claude.at >= GATHER_TIME + claude.thinkFor) {
        claude.phase = "write";
        this.flareStation("claude", 1.3);
        this.packet(LINK.dashboardClaude, -1, this.lastTint, "reply");
      }
    },

    /* ---------------- the scoreboard ---------------- */

    /** The scoreboard was clicked: the next vital, drawn the other way round. */
    switchVital() {
      this.vital = (this.vital + 1) % VITALS.length;
      this.sweep = -this.sweep;
      this.boardAt = this.time;
      this.onVital?.(this.vital);
    },

    /* ---------------- every frame ---------------- */

    advanceBody(dt) {
      // Effort drains away at rest, and heart and breath follow it.
      this.effort *= Math.exp(-dt / EFFORT_REST);
      // Quick to answer the first effort, slower to add to a lot of it, so
      // one rally already shows.
      const eased = 1 - (1 - Math.min(this.effort, 1)) ** 2;
      const bpmTarget = lerp(REST_BPM, MAX_BPM, eased);
      const lag = bpmTarget > this.bpm ? BPM_RISE : BPM_FALL;
      this.bpm += (bpmTarget - this.bpm) * Math.min(1, dt / lag);
      const breathsTarget = lerp(REST_BREATHS, MAX_BREATHS, eased);
      this.breaths += (breathsTarget - this.breaths) * Math.min(1, dt / (lag * 1.3));
      this.peakBpm = Math.max(this.peakBpm, this.bpm);
      this.peakBreaths = Math.max(this.peakBreaths, this.breaths);

      if (this.still) {
        this.beat = 0;
        return;
      }

      const before = Math.floor(this.heartPhase);
      this.heartPhase += (this.bpm / 60) * dt;
      if (Math.floor(this.heartPhase) > before) this.beatAt = this.time;
      this.beat = beatStrength(this.heartPhase % 1);
      this.breathPhase += (this.breaths / 60) * dt;
      this.nightPhase += dt / (RIBBON_LAP_TIME * NIGHT_LAPS);
    },

    advanceAthlete() {
      const { athlete, time } = this;
      const gone = smooth((time - athlete.movedAt) / athlete.moveFor);
      athlete.x = lerp(athlete.fromX, athlete.toX, gone);
      athlete.z = lerp(athlete.fromZ, athlete.toZ, gone);
    },

    /** Moves everything on by `dt` seconds. */
    advance(dt) {
      this.time += dt;
      this.advanceBody(dt);
      this.advanceAthlete();
      this.advanceRally();
      this.advanceScan();
      this.advancePackets(dt);
      this.advanceClaude();

      this.ripples = this.ripples.filter(
        (ripple) => (this.time - ripple.at) * RIPPLE_SPEED < ripple.reach,
      );
    },
  };

  return lab;
}
