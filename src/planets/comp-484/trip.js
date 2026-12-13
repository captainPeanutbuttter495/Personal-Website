// src/planets/comp-484/trip.js
// The state of the trip: one plain object that everything in the scene reads
// every frame, and the few things that can happen to it. It is changed every
// frame, so it is kept out of React's state.
import {
  AFTERGLOW_FROM,
  AFTERGLOW_TIME,
  ASTRAL_LEVEL,
  AUTO_CLIMB_CEILING,
  AUTO_CLIMB_DELAY,
  AUTO_CLIMB_RATE,
  CENTRE_EASE,
  CENTRE_STEER,
  COLOUR_CYCLE_RANGE,
  COLOUR_CYCLE_SPEED,
  COME_DOWN_TIME,
  COME_UP_TIME,
  FLAVOURS,
  FLAVOUR_EASE,
  KALEIDOSCOPE_FOLDS,
  KALEIDOSCOPE_FOLD_EASE,
  KALEIDOSCOPE_START_FOLDS,
  KALEIDOSCOPE_TURN_SPEED,
  RIPPLE_LIFE,
  RIPPLE_MIN_HUE_STEP,
  RIPPLE_SPEED,
  RIPPLE_WIDTH,
  RUSH_TIME,
  SOBER_HOLD,
  TAB_STRENGTH,
} from "./tuning";

export const RIPPLE_SLOTS = 4;
// Seconds the kaleidoscope shows by itself after the eye is clicked, so the
// click does something even before the trip has reached the mirrors.
const GLIMPSE_TIME = 6;

/** 0 below the range, 1 above it, and a smooth rise between. */
export function ramp(level, [starts, full]) {
  const t = Math.min(1, Math.max(0, (level - starts) / (full - starts)));
  return t * t * (3 - 2 * t);
}

function between([least, most]) {
  return least + Math.random() * (most - least);
}

export function createTrip() {
  return {
    clock: 0, // seconds the scene has been moving
    level: 0, // how deep the trip is right now, 0 to 1
    target: 0, // where the level is headed
    holdUntil: AUTO_CLIMB_DELAY, // the level does not climb by itself before this, on `clock`

    rushAt: -Infinity, // when the last tab was taken
    rush: 0, // the swell after it, 1 falling to 0
    afterglowAt: -Infinity, // when the water was last drunk
    afterglow: 0, // what lingers after it, 1 falling to 0

    flavour: 0, // which of FLAVOURS the geometry shows
    mix: FLAVOURS.map((_, i) => (i === 0 ? 1 : 0)), // how much of each is showing
    palette: 0, // where in the spectrum the geometry's colours start
    hue: 0, // how far the whole picture's colours have turned, in radians
    tunnelDir: 1, // which way the tunnel turns: 1 or -1

    folds: KALEIDOSCOPE_START_FOLDS, // mirrors in the kaleidoscope now
    nextFolds: KALEIDOSCOPE_START_FOLDS, // the count it is changing to
    blink: 1, // 1 with the eye open; dips to 0 and back as the count changes
    blinking: 0, // 0 not blinking, 1 closing, 2 opening
    mirrorDir: 1, // which way the mirrors turn
    mirrorTurn: 0, // how far they have turned, in radians
    glimpseAt: -Infinity, // when the eye was last clicked
    glimpse: 0, // the kaleidoscope shown for that click, 1 falling to 0

    centre: { x: 0.5, y: 0.5 }, // middle of the tunnel and the kaleidoscope, on the screen

    ripples: Array.from({ length: RIPPLE_SLOTS }, () => ({
      x: 0,
      y: 0,
      born: -Infinity,
      speed: 0,
      width: 0,
      hue: 0,
    })),
    rippleCount: 0,
    rippleHue: Math.random(),

    // The flight out of the body. AstralBody keeps these up to date.
    astral: {
      out: 0, // how far out of the body the view is, 0 to 1
      surge: 0, // the pull of the tunnel on the way through it, 0 to 1
    },
  };
}

/**
 * Moves the trip on by one frame.
 *
 * @param {Object} trip
 * @param {number} dt - seconds since the last frame
 * @param {{x: number, y: number}} pointer - where the pointer is, -1 to 1
 * @param {boolean} still - nothing may move (reduced motion)
 */
export function advanceTrip(trip, dt, pointer, still) {
  if (still) {
    // No clock, no easing: a click takes effect at once and then nothing
    // changes until the next.
    trip.level = trip.target;
    trip.mix = trip.mix.map((_, i) => (i === trip.flavour ? 1 : 0));
    trip.folds = trip.nextFolds;
    trip.blink = 1;
    trip.blinking = 0;
    return;
  }

  trip.clock += dt;

  // Left alone, the trip comes up by itself, part of the way.
  if (trip.clock > trip.holdUntil && trip.target < AUTO_CLIMB_CEILING) {
    trip.target = Math.min(
      AUTO_CLIMB_CEILING,
      trip.target + AUTO_CLIMB_RATE * dt,
    );
  }

  // Out of the body is always deep in the trip.
  const goal = Math.max(trip.target, trip.astral.out * ASTRAL_LEVEL);
  const time = goal > trip.level ? COME_UP_TIME : COME_DOWN_TIME;
  trip.level += (goal - trip.level) * (1 - Math.exp((-3 * dt) / time));

  // Both rise at once and fall away slowly, never in a flash.
  trip.rush = swell(trip.clock - trip.rushAt, RUSH_TIME);
  trip.afterglow = swell(trip.clock - trip.afterglowAt, AFTERGLOW_TIME);
  trip.glimpse = swell(trip.clock - trip.glimpseAt, GLIMPSE_TIME);

  // One pattern gives way to the next.
  const blend = 1 - Math.exp(-FLAVOUR_EASE * dt);
  for (let i = 0; i < trip.mix.length; i++) {
    trip.mix[i] += ((i === trip.flavour ? 1 : 0) - trip.mix[i]) * blend;
  }

  trip.hue += COLOUR_CYCLE_SPEED * ramp(trip.level, COLOUR_CYCLE_RANGE) * dt;
  trip.mirrorTurn += KALEIDOSCOPE_TURN_SPEED * trip.mirrorDir * dt;

  // A new mirror count comes in behind a blink: the mirrors fade out, the
  // count changes while they are gone, and they fade back in.
  if (trip.blinking === 1) {
    trip.blink = Math.max(0, trip.blink - KALEIDOSCOPE_FOLD_EASE * dt);
    if (trip.blink === 0) {
      trip.folds = trip.nextFolds;
      trip.blinking = 2;
    }
  } else if (trip.blinking === 2) {
    trip.blink = Math.min(1, trip.blink + KALEIDOSCOPE_FOLD_EASE * dt);
    if (trip.blink === 1) trip.blinking = 0;
  }

  // The middle of it all leans toward the pointer.
  const follow = 1 - Math.exp(-CENTRE_EASE * dt);
  trip.centre.x += (0.5 + pointer.x * CENTRE_STEER - trip.centre.x) * follow;
  trip.centre.y += (0.5 + pointer.y * CENTRE_STEER - trip.centre.y) * follow;
}

/** 0 before it starts, up to 1 over the first tenth, then back down to 0. */
function swell(age, life) {
  if (age < 0 || age >= life) return 0;
  const rise = life * 0.1;
  if (age < rise) {
    const t = age / rise;
    return t * t * (3 - 2 * t);
  }
  const t = 1 - (age - rise) / (life - rise);
  return t * t;
}

/**
 * A tab is taken: the trip goes a stage deeper and the geometry changes to
 * that tab's pattern. The colours and the way the tunnel turns change every
 * time, also for a second tab of the same pattern.
 */
export function takeTab(trip, flavour) {
  trip.target = Math.min(
    1,
    Math.max(trip.target, trip.level) + TAB_STRENGTH,
  );
  trip.flavour = flavour;
  trip.palette = (trip.palette + 0.2 + Math.random() * 0.6) % 1;
  trip.tunnelDir = -trip.tunnelDir;
  trip.rushAt = trip.clock;
}

/** The water is drunk: the trip comes down and stays down for a while. */
export function drinkWater(trip) {
  if (trip.level >= AFTERGLOW_FROM) trip.afterglowAt = trip.clock;
  trip.target = 0;
  trip.holdUntil = trip.clock + SOBER_HOLD;
}

/**
 * The third eye is clicked: a new mirror count, never the one it had, and
 * the mirrors turn the other way.
 */
export function turnKaleidoscope(trip) {
  const others = KALEIDOSCOPE_FOLDS.filter((n) => n !== trip.nextFolds);
  trip.nextFolds = others[Math.floor(Math.random() * others.length)];
  trip.mirrorDir = -trip.mirrorDir;
  trip.blinking = 1;
  trip.glimpseAt = trip.clock;
}

/**
 * A ripple starts at a point on the screen (0 to 1 each way, from the bottom
 * left). Its colour is well away from the last one's, and its speed and
 * width are its own.
 */
export function addRipple(trip, x, y) {
  trip.rippleHue =
    (trip.rippleHue +
      RIPPLE_MIN_HUE_STEP +
      Math.random() * (1 - 2 * RIPPLE_MIN_HUE_STEP)) %
    1;

  const ripple = trip.ripples[trip.rippleCount % RIPPLE_SLOTS];
  trip.rippleCount += 1;
  ripple.x = x;
  ripple.y = y;
  ripple.born = trip.clock;
  ripple.speed = between(RIPPLE_SPEED);
  ripple.width = between(RIPPLE_WIDTH);
  ripple.hue = trip.rippleHue;
}

/** How strong a ripple is now: it fades in, so it never flashes, then out. */
export function rippleStrength(trip, ripple) {
  return swell(trip.clock - ripple.born, RIPPLE_LIFE);
}
