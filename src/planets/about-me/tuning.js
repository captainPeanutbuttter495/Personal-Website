// src/planets/about-me/tuning.js
// Every number of the home world. The sea lies at height 0 and the island
// sits in the middle of it. The camera looks from +z toward -z.
//
// Places in the sky are given as [azimuth, elevation] in degrees: azimuth 0
// is straight ahead as the page opens and positive is to the right;
// elevation is how far above the horizon.

/* ============================================================
   🎥 CAMERA (EDIT THESE)
   ============================================================ */

export const CAMERA_FOV = 55;
export const CAMERA_POSITION = [0, 22, 175];
export const CAMERA_TARGET = [0, 30, 0]; // the point the camera orbits
export const CAMERA_MIN_DISTANCE = 60;
export const CAMERA_MAX_DISTANCE = 240;
// How far the camera may swing over the top and down toward the sea, in
// degrees from straight above. Keep the second under 97, or at full distance
// the camera goes under the water.
export const CAMERA_MIN_POLAR = 78;
export const CAMERA_MAX_POLAR = 96;
// How far it may swing to either side, in degrees.
export const CAMERA_MAX_AZIMUTH = 40;

export const CLICK_SLOP = 6; // pixels the pointer may move and still count as a click
export const NARROW_WIDTH = 700; // pixels; narrower screens get the lighter scene
export const SLEEPING_TAB_FPS = 15; // below this the tab is asleep, not slow

/* ============================================================
   🌙 MOON (EDIT THESE)
   It is always night here.
   ============================================================ */

export const MOON_AZIMUTH = 33;
export const MOON_ELEVATION = 19;
export const MOON_SIZE = 2.1; // degrees from its centre to its edge
export const MOON_COLOR = "#EEF3FF";
export const MOON_BRIGHTNESS = 0.8;
export const MOON_HALO_SIZE = 4.5; // the soft ring round it, in moon radii
export const MOON_HALO_STRENGTH = 0.3;
export const MOON_HALO_COLOR = "#9FB4FF";

/* ============================================================
   🌌 SKY (EDIT THESE)
   ============================================================ */

// The sky's colour at heights above the horizon, lowest first: [degrees,
// colour]. Between two of them it shades from one to the other.
export const SKY_COLORS = [
  [0, "#2F3F64"],
  [5, "#4B4663"],
  [20, "#555259"],
  [45, "#575657"],
  [90, "#585759"],
];
export const SKY_BRIGHTNESS = 1.0;

export const STAR_COUNT = 2600;
export const STAR_SIZE = 2.6; // pixels, for the largest
export const STAR_BRIGHTNESS = 1.0;
// A band of stars lying across the sky, like the Milky Way.
export const STAR_BAND_SHARE = 0.35; // share of the stars that are in it
export const STAR_BAND_WIDTH = 0.16; // how thick it is
export const STAR_BAND_TILT = 58; // degrees it leans from the horizon

/* ============================================================
   💡 LIGHT (EDIT THESE)
   ============================================================ */

export const MOONLIGHT_COLOR = "#A9C1FF";
export const MOONLIGHT_INTENSITY = 0.7;

// Light from the whole sky (above) and off the sea (below).
export const SKY_LIGHT = "#5C74C8";
export const GROUND_LIGHT = "#1B2436";
export const AMBIENT = 1.6;

export const EXPOSURE = 0.95; // how bright the whole picture is

export const BLOOM_INTENSITY = 0.7;
export const BLOOM_THRESHOLD = 0.85; // how bright a thing has to be to glow
export const BLOOM_SMOOTHING = 0.25;
export const VIGNETTE_DARKNESS = 0.45;

/* ============================================================
   🌊 SEA (EDIT THESE)
   ============================================================ */

export const MIRROR_SIZE = 1024; // pixels across the sea's reflection
export const MIRROR_SIZE_LOW = 512; // on small screens and slow machines
export const WAVE_SIZE = 1.1; // higher = smaller waves
export const WAVE_DISTORTION = 3.4; // how much the waves bend the reflection
export const WAVE_SPEED = 1.0;
export const WATER_COLOR = "#020A18";
export const MOON_GLITTER_COLOR = "#5E78B8"; // the moon's glitter on the waves

/* ============================================================
   ✨ GLOWING WATER (EDIT THESE)
   A click on the sea sends out a ring of blue light.
   ============================================================ */

export const GLOW_COLOR = "#38C8FF";
export const GLOW_STRENGTH = 1.5;
export const GLOW_REACH = 46; // how far a ring spreads, for a ring of size 1
export const GLOW_LIFE = 5.5; // seconds a ring lasts
export const GLOW_WIDTH = 2.4; // thickness of the ring as it sets out
export const GLOW_SIZE_MIN = 0.7; // each ring's size is between these
export const GLOW_SIZE_MAX = 1.5;
export const GLOW_DRIFT = 3; // fastest a ring slides over the water, units per second
export const GLOW_SPARKLE_SIZE = 1.5; // size of the specks of light in a ring
export const GLOW_CLICK_REACH = 700; // clicks farther out than this do nothing

/* ============================================================
   🏝️ ISLAND (EDIT THESE)
   ============================================================ */

export const ISLAND_LENGTH = 62; // from its middle to the shore, left and right
export const ISLAND_WIDTH = 34; // from its middle to the shore, front and back
export const ISLAND_HEIGHT = 5;
export const SAND_COLOR = "#D8C49A";
export const WET_SAND_COLOR = "#7E6F58";
export const ROCK_COLOR = "#5B5F6B";

// Where each thing stands, as [x, z].
export const LIGHTHOUSE_SPOT = [-43, -7];
export const CAPSULE_SPOT = [33, -6];
export const ROCKET_SPOT = [47, 7];
export const FLAG_SPOT = [-13, 13];
export const CAMPFIRE_SPOT = [11, 17];

/* ============================================================
   🗼 LIGHTHOUSE (EDIT THESE)
   Its beam is the pulsar seen from the galaxy, and takes the
   pulsar's colour from src/galaxy/tuning.js.
   ============================================================ */

export const LIGHTHOUSE_WALL_COLOR = "#EDEFF4";
export const LIGHTHOUSE_BAND_COLOR = "#2B5FB8";
export const LIGHTHOUSE_ROOF_COLOR = "#17294D";
export const LIGHTHOUSE_TURN_SPEED = 0.35; // radians per second
// A click swings the beam round: between this many turns, over this long.
export const LIGHTHOUSE_SWING_MIN = 0.75;
export const LIGHTHOUSE_SWING_MAX = 1.75;
export const LIGHTHOUSE_SWING_TIME = 1.6; // seconds
export const LIGHTHOUSE_BEAM_LENGTH = 300;
export const LIGHTHOUSE_BEAM_WIDTH = 20; // radius at its far end
export const LIGHTHOUSE_BEAM_STRENGTH = 0.55;
export const LIGHTHOUSE_LAMP_GLOW = 3.5; // above 1 it glows (bloom)
export const LIGHTHOUSE_LIGHT = 3000; // the beam's light on the island

/* ============================================================
   🚀 CAPSULE AND ROCKET (EDIT THESE)
   A click on either launches the rocket toward one of the
   planets in the sky, a different one each time.
   ============================================================ */

export const CAPSULE_COLOR = "#E9E6DF";
export const CAPSULE_SHIELD_COLOR = "#3A2A22";
export const CAPSULE_WINDOW_GLOW = 2.2; // above 1 it glows (bloom)

export const ROCKET_COLOR = "#F2F4F8";
export const ROCKET_TRIM_COLOR = "#2B6FE0";
export const ROCKET_ACCELERATION = 26; // units per second, every second
export const ROCKET_TOP_SPEED = 260;
// It climbs straight up at first, and has leaned over toward its planet by
// the second time.
export const ROCKET_TURN_FROM = 0.8; // seconds after lift-off
export const ROCKET_TURN_BY = 5;
export const ROCKET_AIM_SCATTER = 0.12; // how far off the planet it may aim
export const ROCKET_FLIGHT_TIME = 9; // seconds before it is out of sight
export const ROCKET_REBUILD_GAP = 3; // seconds before the next rocket appears
export const ROCKET_REBUILD_TIME = 1.2; // seconds it takes to appear
export const ROCKET_FLAME_COLOR = "#FFB347";
export const ROCKET_FLAME_GLOW = 4; // above 1 it glows (bloom)
export const ROCKET_LIGHT = 1200; // the flame's light on the island
export const ROCKET_TRAIL_PUFFS = 220;
export const ROCKET_TRAIL_GAP = 0.025; // seconds between puffs
export const ROCKET_TRAIL_LIFE = 2.6; // seconds a puff lasts
export const ROCKET_TRAIL_SIZE = 9;
export const ROCKET_LIFTOFF_RING = 2.4; // size of the ring of light it leaves on the sea

/* ============================================================
   🚩 FLAG, FLIGHT CASE AND PAPER PLANE (EDIT THESE)
   A click opens the case and a paper plane glides out over the
   sea, a different way each time.
   ============================================================ */

export const FLAG_COLOR = "#0B2545";
export const FLAG_STRIPE_COLOR = "#60A5FA";
export const FLAG_WAVE = 0.45; // how far the cloth swings
export const FLAG_WAVE_SPEED = 3.2;
export const CASE_COLOR = "#27384F";
export const CASE_TRIM_COLOR = "#9AA7B8";
export const CASE_OPEN_TIME = 2.4; // seconds the lid stays up

export const PLANE_COLOR = "#F4F6FA";
export const PLANE_SIZE = 1.5;
export const PLANE_SPEED = 15; // units per second
export const PLANE_TOSS = 9; // how hard it is thrown upward
export const PLANE_SINK = 1.7; // units per second it comes down, once gliding
export const PLANE_WEAVE = 0.35; // radians it weaves to either side
export const PLANE_CURVE = 0.14; // radians per second, the most its path bends
export const PLANE_MIN_TURN = 60; // degrees, at least, between one plane's way and the next
export const PLANE_LIMIT = 6; // planes in the air at once
export const PLANE_FADE = 2.5; // seconds it floats before it is gone
export const PLANE_LANDING_RING = 0.55; // size of the ring of light where it lands

/* ============================================================
   🔥 CAMPFIRE (EDIT THESE)
   A click sends up a burst of sparks, drifting a different way
   each time.
   ============================================================ */

export const FIRE_COLOR = "#FF7A1A";
export const FIRE_CORE_COLOR = "#FFD27A";
export const FIRE_GLOW = 2.6; // above 1 it glows (bloom)
export const FIRE_LIGHT = 160; // its light on the island
export const FIRE_LIGHT_REACH = 80;
export const FIRE_FLARE = 1.8; // how much it flares up on a click
export const FIRE_FLARE_TIME = 1.2; // seconds the flare lasts

export const EMBER_COUNT = 46; // always rising
export const EMBER_HEIGHT = 11;
export const EMBER_SIZE = 5;
export const SPARK_COUNT = 170; // in a burst
export const SPARK_LIFE = 3.4; // seconds
export const SPARK_SIZE = 7;
export const SPARK_DRIFT = 4.5; // units per second the burst is carried sideways
export const SPARK_MIN_TURN = 60; // degrees, at least, between one burst's way and the next
export const SPARK_COOLDOWN = 0.35; // seconds between bursts

/* ============================================================
   🪐 PLANETS IN THE SKY (EDIT THESE)
   The other planets of the galaxy, seen from home. A click
   flies to that planet's page.
   ============================================================ */

// One place for each planet, in the order of the planet registry
// (src/planets/index.js): the projects first, then the courses.
// Keep them under about 21 degrees, or on a short window they go behind the
// navbar, and clear of the moon (MOON_AZIMUTH, MOON_ELEVATION).
export const SKY_PLANET_SPOTS = [
  [-38, 9],
  [-21, 14],
  [3, 10],
  [21, 9],
  [40, 7],
  [-29, 19.5],
  [-8, 20.5],
  [12, 19.5],
];
export const SKY_PLANET_SIZE = 2.2; // degrees from its centre to its edge
export const SKY_PLANET_LABEL_SIZE = 0.75; // degrees; the height of a name's letters

// Flying to one: the camera turns to it and closes in, and the screen
// flashes its colour.
export const DEPART_TIME = 1.1; // seconds
export const DEPART_FOV = 16; // field of view at the end
export const DEPART_FLASH_START = 0.4; // share of DEPART_TIME before the flash starts

/* ============================================================
   💬 WORDS (EDIT THESE)
   ============================================================ */

export const HINT_SIZE = 2.8; // the words over a thing under the pointer
export const HINT_COLOR = "#FFE9A8";

// The name and line shown over the sea as the page opens (the words
// themselves are PROFILE in content.js). False for no title at all.
export const ARRIVAL_TITLE = true;
