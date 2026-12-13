// src/planets/hsi-website/tuning.js
// Every colour and number of the HSI Equity Innovation Hub page's scene: the
// national network as a map of lights. The colours are the Hub's own, from
// its brand deck (VIP Brand Structure) and the live site's stylesheet.

/* ============================================================
   🎨 BRAND PALETTE (EDIT THESE)
   The names are the brand deck's.
   ============================================================ */

export const BRAND = {
  // Neutrals
  onyx: "#121316", // dark ground
  carbon: "#1A1C20", // dark cards and bars
  parchment: "#F2EEE9", // light ground
  lightGrey: "#E8E8E8", // text on dark
  white: "#FFFFFF", // light cards

  // Primary palette
  cyan: "#4ECDC4", // Immersive Cyan
  wisteria: "#B79BF2",
  sky: "#C7D9F1", // Cloudy Sky
  redOrange: "#F83B00",

  // Buttons
  cherry: "#BD3547", // Intense Cherry: the button on dark
  burntRose: "#932735", // the button on light
  brownRed: "#A12B3B", // a button under the pointer
  cherryPink: "#F1A7B1", // Cherry: small print on dark

  // Tones that can carry text on parchment
  cyan600: "#176D69",
  sky600: "#526F94",
  sky700: "#374B68",
  violet600: "#5641B3",
  orange700: "#992300",

  // Pale tones, for soft washes on parchment
  cyan100: "#DDF7F5",
  violet100: "#F2ECFD",
};

// The colours a ripple, a pulse or a wave can take: each as it shows on the
// dark ground and on the light one. One is picked afresh every time, never
// the one before.
export const SIGNALS = [
  { dark: BRAND.cyan, light: BRAND.cyan600 },
  { dark: BRAND.wisteria, light: BRAND.violet600 },
  { dark: BRAND.sky, light: BRAND.sky700 },
  { dark: BRAND.redOrange, light: BRAND.orange700 },
  { dark: BRAND.cherryPink, light: BRAND.burntRose },
];

// What each kind of place is lit in: [on dark, on light].
export const KIND_COLORS = {
  hub: [BRAND.cherry, BRAND.burntRose], // CSUN
  regional: [BRAND.cyan, BRAND.cyan600], // Regional Hubs
  collaborator: [BRAND.wisteria, BRAND.violet600], // Program Collaborators
};

/* ============================================================
   🎥 CAMERA (EDIT THESE)
   ============================================================ */

export const CAMERA_FOV = 45;
export const CAMERA_POSITION = [0, 118, 120];
export const CAMERA_TARGET = [0, 0, 6]; // the point the camera orbits
export const CAMERA_MIN_DISTANCE = 70;
export const CAMERA_MAX_DISTANCE = 230;
// How far it may tilt, in degrees from straight above.
export const CAMERA_MIN_POLAR = 12;
export const CAMERA_MAX_POLAR = 68;
// How far it may swing to either side, in degrees.
export const CAMERA_MAX_AZIMUTH = 50;
// On a screen narrower than this shape (width over height) the camera backs
// off, so the whole country still fits.
export const CAMERA_FIT_ASPECT = 1.45;

export const CLICK_SLOP = 6; // pixels the pointer may move and still count as a click
export const NARROW_WIDTH = 700; // pixels; narrower screens get the lighter scene
// A frame rate at or under this is a tab that was asleep, not a slow machine.
export const SLEEPING_TAB_FPS = 10;

/* ============================================================
   🗺️ MAP (EDIT THESE)
   The lower 48 states, drawn in dots.
   ============================================================ */

export const MAP_SCALE = 220; // how big the country is: about 160 units coast to coast
export const DOT_SPACING = 1.9; // from one dot to the next
export const DOT_SPACING_LOW = 2.5; // on a small or struggling screen
export const DOT_SIZE = 0.72; // a dot's width, in the same units
export const DOT_LIT_GROWTH = 0.9; // how much a dot swells under a ripple (0.9 = nearly double)
export const DOT_COLOR_DARK = BRAND.sky600;
export const DOT_COLOR_LIGHT = BRAND.sky700;
export const DOT_OPACITY_DARK = 0.6;
export const DOT_OPACITY_LIGHT = 0.6;
export const DOT_SHIMMER = 0.22; // the slow breathing of the unlit dots; 0 for none

/* ============================================================
   🏫 CAMPUS LIGHTS (EDIT THESE)
   ============================================================ */

// Several campuses share one city, so the lights are nudged apart until no
// two stand closer than this (the site's own map does the same).
export const CAMPUS_MIN_GAP = 4.4;
export const CAMPUS_HEIGHT = { regional: 9, collaborator: 5.5 }; // of the column of light
export const CAMPUS_BEAM_RADIUS = 0.2;
export const CAMPUS_HEAD_RADIUS = 0.5; // the ball at the top
export const CAMPUS_BASE_RADIUS = 0.9; // the ring on the ground
export const CAMPUS_HIT_RADIUS = 2.1; // the unseen column that takes the pointer
export const FLARE_TIME = 1.3; // seconds a light stays flared
export const FLARE_GAIN = 2.6; // how much brighter a flared light is
export const FLARE_STRETCH = 0.7; // how much taller (0.7 = 70% taller)
export const HOVER_GAIN = 0.6; // how much brighter under the pointer

/* ============================================================
   🔴 THE HUB: CSUN (EDIT THESE)
   ============================================================ */

export const HUB_HEIGHT = 15;
// How much brighter again than the other lights it is drawn on the dark
// ground: red needs more than cyan does to glow as much.
export const HUB_GLOW = 1.5;
export const HUB_BEAM_RADIUS = 0.34;
export const HUB_HEAD_RADIUS = 0.85;
export const HUB_BASE_RADIUS = 1.5; // the ring on the ground
export const HUB_HIT_RADIUS = 2.6;
export const HUB_RINGS = 3; // rings going out over the ground at once
export const HUB_RING_REACH = 9; // how wide one gets before it has faded
export const HUB_RING_TIME = 4.5; // seconds one takes
export const HUB_LABEL = "CSUN";
export const HUB_LABEL_SIZE = 2.3;
// Where its name stands, from the foot of the light: [east, up, south]. It
// is out over the Pacific, clear of the campuses crowded round Los Angeles.
export const HUB_LABEL_OFFSET = [-7, 1.4, 8.5];
export const HUB_LABEL_COLORS = [BRAND.cherryPink, BRAND.burntRose]; // [on dark, on light]

/* ============================================================
   🌉 ARCS AND PULSES (EDIT THESE)
   ============================================================ */

export const ARC_WIDTH = 0.28; // of the ribbon
export const ARC_LIFT = 0.3; // how high an arc rises, as a share of its length
export const ARC_MIN_LIFT = 2.5;
export const ARC_MAX_LIFT = 30;
// How far an arc bows to one side, as a share of its length: [least, most].
// A click on its campus bows it afresh, to the other side.
export const ARC_BOW = [0.06, 0.2];
export const ARC_BOW_TIME = 0.7; // seconds it takes to settle into a new bow
export const ARC_OPACITY = 0.34; // with no pulse on it
export const ARC_FLOW_SPEED = 0.35; // how fast the faint shimmer runs out from the hub

export const PULSE_SPEED = 46; // units per second
export const PULSE_MIN_TIME = 0.55; // seconds a pulse takes on even the shortest arc
export const PULSE_TAIL = 0.3; // how long a tail it draws, as a share of the arc
export const PULSE_HEAD_SIZE = 1.5; // the bright point at its head

/* ============================================================
   💧 RIPPLES (EDIT THESE)
   A click on the map.
   ============================================================ */

export const RIPPLE_SPEED = [26, 40]; // units per second: [slowest, fastest]
export const RIPPLE_REACH = [38, 60]; // how far one goes before it has faded
export const RIPPLE_WIDTH = 3.2; // of the lit band
export const RIPPLE_SLOTS = 8; // drawn at once; an older one makes way
export const RIPPLE_FLICKER = 0.55; // how hard it flares a light it passes (1 = a click's worth)
export const RIPPLE_HURRY = 2.6; // how many times faster a pulse runs when one crosses it
export const RIPPLE_HURRY_TIME = 0.9; // seconds before the pulse is back to its own speed
export const PICK_RIPPLE_REACH = 14; // the small ripple under a clicked campus

/* ============================================================
   🚀 CHALLENGE LAUNCH (EDIT THESE)
   A click on the hub.
   ============================================================ */

export const LAUNCH_SPEED = 52; // units per second the wave crosses the map
export const LAUNCH_TRAIL = 26; // how far behind its front the dots stay lit
export const LAUNCH_MIN_TURN = 1.0; // radians; a sweep comes from at least this far round from the last
export const COUNT_TIME = 2.4; // seconds the numbers take to count up

/* ============================================================
   🌗 DARK AND LIGHT (EDIT THESE)
   ============================================================ */

export const GROUND_DARK = BRAND.onyx;
export const GROUND_LIGHT = BRAND.parchment;
export const MODE_TIME = 0.9; // seconds the scene takes to turn from one to the other

// How much brighter than its own colour a light is drawn, so it glows.
export const GLOW_DARK = 1.35;
export const GLOW_LIGHT = 1.0; // on parchment a light is plain colour: nothing glares

// The wash of colour on the ground under the map: [left, right].
export const WASH_DARK = [BRAND.cyan, BRAND.wisteria];
export const WASH_LIGHT = [BRAND.cyan100, BRAND.violet100];
// Small numbers go a long way here: much over 0.03 and the dark ground
// stops reading as onyx.
export const WASH_OPACITY_DARK = 0.015;
export const WASH_OPACITY_LIGHT = 0.3;
export const WASH_RADIUS = 190;

export const STAR_COUNT = 900; // seen only on the dark ground, with the camera low
export const STAR_COUNT_LOW = 400;

/* ============================================================
   ✨ GLOW (EDIT THESE)
   ============================================================ */

export const BLOOM_DARK = 0.45; // much higher and the lights round Los Angeles run into one white blot
export const BLOOM_LIGHT = 0; // parchment is bright enough to bloom all over, so it is off
// How bright a thing has to be to glow. It is low because brightness here
// is as the eye weighs it, and a pure red, however strong, weighs little:
// much higher and CSUN's light would not glow at all.
export const BLOOM_THRESHOLD = 0.3;
export const BLOOM_SMOOTHING = 0.3;
export const VIGNETTE_DARKNESS = 0.45;

/* ============================================================
   🏷️ THE CAMPUS TAG (EDIT THESE)
   ============================================================ */

export const TAG_TIME = 7; // seconds a clicked campus stays named
