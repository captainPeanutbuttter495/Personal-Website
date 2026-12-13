// src/planets/comp-584/tuning.js
import * as THREE from "three";

const DEG = Math.PI / 180;

/* ============================================================
   🎥 CAMERA (EDIT THESE)
   ============================================================ */

export const CAMERA_FOV = 55;
export const CAMERA_POSITION = [0, 11, 48];
export const CAMERA_TARGET = [0, 8, 0]; // the point the camera orbits
export const CAMERA_MIN_DISTANCE = 24;
export const CAMERA_MAX_DISTANCE = 110;
// How far the camera may swing over the top and under the island, in degrees
// from straight above.
export const CAMERA_MIN_POLAR = 25;
export const CAMERA_MAX_POLAR = 105;

/* ============================================================
   🕳️ BLACK HOLE (EDIT THESE)
   Lengths here are in hole radii: 1 is the edge of the hole
   itself (the event horizon).
   ============================================================ */

// Where it hangs in the sky. Azimuth 0 is straight behind the island as the
// page opens; positive swings it to the right.
export const HOLE_AZIMUTH = 0; // degrees
export const HOLE_ELEVATION = 11; // degrees above the horizon

// How far away it is. Closer = bigger in the sky. The dark circle is about
// 2.6 radii across its middle, so at 21 it is roughly 7 degrees from centre
// to edge. Keep this above DISK_OUTER, or the camera ends up inside the disk.
export const HOLE_DISTANCE = 21;

// World units per hole radius. Only matters for how much the hole shifts as
// the camera moves: higher = it sits more firmly in the sky.
export const HOLE_WORLD_SCALE = 150;

// Light-bending quality: how many steps each ray near the hole takes.
export const SKY_STEPS = 80;
export const SKY_STEPS_LOW = 48; // small screens, or when the frame rate sags
export const NARROW_WIDTH = 700; // pixels; below this the low step count is used
// A frame rate under this is taken for a tab the browser has put to sleep,
// not for a slow machine, and does not lower the quality.
export const SLEEPING_TAB_FPS = 8;

// Rays that pass farther from the hole than this skip the stepping and get a
// simple bend instead. Keep it a few radii above DISK_OUTER.
export const SKY_FAR_DISTANCE = 16;

/* ============================================================
   💿 ACCRETION DISK (EDIT THESE)
   ============================================================ */

export const DISK_INNER = 3; // hole radii
export const DISK_OUTER = 12;

// How far above the disk's plane the camera looks from. Small = nearly
// edge-on, which is what wraps the far side over the top of the hole.
export const DISK_TILT = 7; // degrees
export const DISK_ROLL = -14; // degrees; leans the whole disk sideways

export const DISK_BRIGHTNESS = 1.8; // above 1 it starts to glow (bloom)
export const DISK_OPACITY = 0.95;
export const DISK_SPIN = 0.22; // radians per second at the inner edge
export const DISK_FLOW_PERIOD = 14; // seconds each swirl pattern lives
// How much brighter the side turning toward the viewer is. 0 = even.
export const DISK_DOPPLER = 0.14;

export const DISK_HOT_COLOR = "#FFF3DC"; // inner edge
export const DISK_MID_COLOR = "#FF8A2B";
export const DISK_RIM_COLOR = "#8B3DFF"; // outer edge: End purple

/* ============================================================
   ✨ SKY (EDIT THESE)
   ============================================================ */

export const SKY_BASE_COLOR = "#06020C"; // the darkest the sky gets
export const STAR_BRIGHTNESS = 1.0;
// 0 to 1: the share of possible stars that are left out. Higher = emptier sky.
export const STAR_SPARSITY = 0.3;

// The band of stars across the sky (IterationT's "star ring").
export const BAND_TILT = 32; // degrees from the horizon where it passes the hole
export const BAND_WIDTH = 0.16; // thickness; about the sine of half its width
export const BAND_BRIGHTNESS = 0.1; // the milky glow between its stars
export const BAND_COLOR = "#B79CFF";

export const NEBULA_BRIGHTNESS = 0.09;
export const NEBULA_COLOR_A = "#5B21B6";
export const NEBULA_COLOR_B = "#C026D3";

/* ============================================================
   💡 LIGHT AND GLOW (EDIT THESE)
   ============================================================ */

export const BLOOM_INTENSITY = 0.5;
export const BLOOM_THRESHOLD = 1.0; // only things brighter than white glow
export const BLOOM_SMOOTHING = 0.2;

export const AMBIENT_COLOR = "#C4BCE0";
export const AMBIENT_INTENSITY = 0.75;
export const HOLE_LIGHT_COLOR = "#FFC78A"; // the disk's light on the island
export const HOLE_LIGHT_INTENSITY = 2.2;
export const FILL_LIGHT_COLOR = "#E4DAFF"; // soft light on the camera's side
export const FILL_LIGHT_INTENSITY = 1.5;

/* ============================================================
   🏝️ END ISLAND (EDIT THESE)
   One block is one world unit.
   ============================================================ */

export const ISLAND_SEED = 584; // change it for a different island
export const ISLAND_RADIUS = 20; // blocks, centre to the farthest edge
export const ISLAND_DEPTH = 15; // blocks, how far the underside hangs down
export const ISLAND_BUMPS = 2; // blocks, how uneven the top is
export const ISLAND_TURN_SPEED = 0.03; // radians per second

export const PILLAR_RING_RADIUS = 12; // blocks from the centre
// One pillar per entry: its height in blocks. 13 and taller get the wide shape.
export const PILLAR_HEIGHTS = [9, 14, 7, 17, 11, 13, 8];

export const CRYSTAL_COLOR = "#FF4FD8";
export const CRYSTAL_GLOW = 3.0; // above 1 it glows (bloom)
export const CRYSTAL_SPIN_SPEED = 0.9; // radians per second
export const CRYSTAL_BOB = 0.25; // blocks up and down
export const CRYSTAL_LIGHT_INTENSITY = 10;
export const CRYSTAL_LIGHT_REACH = 12; // blocks

export const CHORUS_PLANTS = 6;

/* ============================================================
   🟪 PORTAL PARTICLES (EDIT THESE)
   Small squares drifting up around the island.
   ============================================================ */

export const PARTICLE_COUNT = 260;
export const PARTICLE_RADIUS = 26; // how far out from the centre they reach
export const PARTICLE_BOTTOM = -16;
export const PARTICLE_TOP = 24;
export const PARTICLE_RISE_SPEED = 0.6; // blocks per second, the fastest ones
export const PARTICLE_SIZE = 0.32; // blocks
export const PARTICLE_COLOR_A = "#C084FC";
export const PARTICLE_COLOR_B = "#F0ABFC";

/* ============================================================
   Worked out from the numbers above. Nothing to edit below.
   ============================================================ */

/** Unit vector from the scene toward the hole. */
export const HOLE_DIRECTION = new THREE.Vector3(
  Math.sin(HOLE_AZIMUTH * DEG) * Math.cos(HOLE_ELEVATION * DEG),
  Math.sin(HOLE_ELEVATION * DEG),
  -Math.cos(HOLE_AZIMUTH * DEG) * Math.cos(HOLE_ELEVATION * DEG),
);

// Sideways and upward, as seen when looking at the hole.
const HOLE_RIGHT = new THREE.Vector3()
  .crossVectors(HOLE_DIRECTION, new THREE.Vector3(0, 1, 0))
  .normalize();
const HOLE_UP = new THREE.Vector3().crossVectors(HOLE_RIGHT, HOLE_DIRECTION);

/** `up` leaned toward `right` by an angle. */
function lean(degrees) {
  return HOLE_UP.clone()
    .multiplyScalar(Math.cos(degrees * DEG))
    .addScaledVector(HOLE_RIGHT, Math.sin(degrees * DEG));
}

/** The disk's axis, and two directions lying in the disk. */
export const DISK_NORMAL = lean(DISK_ROLL)
  .multiplyScalar(Math.cos(DISK_TILT * DEG))
  .addScaledVector(HOLE_DIRECTION, -Math.sin(DISK_TILT * DEG))
  .normalize();
export const DISK_X = new THREE.Vector3()
  .crossVectors(DISK_NORMAL, HOLE_DIRECTION)
  .normalize();
export const DISK_Z = new THREE.Vector3().crossVectors(DISK_X, DISK_NORMAL);

/** The axis of the star band: the band is the circle of sky square to it. */
export const BAND_NORMAL = new THREE.Vector3()
  .crossVectors(HOLE_DIRECTION, lean(90 - BAND_TILT))
  .normalize();
