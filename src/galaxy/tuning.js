// src/galaxy/tuning.js
import * as THREE from "three";

/* ============================================================
   🔧 GLOBAL TUNING CONTROLS (EDIT THESE)
   ============================================================ */

// Inner ring: research and work projects. Outer ring: coursework.
export const PROJECTS_RING_RADIUS = 120;
export const COURSES_RING_RADIUS = 200;
// Turns the outer ring so its planets sit between the inner ones.
export const COURSES_RING_ANGLE_OFFSET = Math.PI / 5;

// The faint circle drawn along each ring so it reads as an orbit.
export const ORBIT_COLOR = "#A78BFA";
export const ORBIT_OPACITY = 0.35;
export const ORBIT_WIDTH = 0.6;

export const SPHERE_RADIUS = 9.2;
export const SPHERE_PARTICLES = 2600;
export const LABEL_HEIGHT = 12.0;

export const CENTER_RADIUS = 10.0;
export const CENTER_PARTICLES = 3400;
export const CENTER_LABEL_HEIGHT = 14.0;

export const STAR_COUNT = 6000;

/* ============================================================
   🏷️ LABEL / TEXT BILLBOARD TUNING (EDIT THESE)
   ============================================================ */

export const LABEL_FONT_SIZE = 1.25;
export const CENTER_LABEL_FONT_SIZE = 0.95;

export const LABEL_MAX_WIDTH = 28;

export const LABEL_OUTLINE_WIDTH = 0.02;
export const LABEL_OUTLINE_OPACITY = 0.75;

export const BILLBOARD_LOCK_X = false;
export const BILLBOARD_LOCK_Y = false;
export const BILLBOARD_LOCK_Z = false;

/* ============================================================
   🌑 DIMMING / BRIGHTNESS CONTROLS (EDIT THESE)
   ============================================================ */

export const BLOOM_INTENSITY = 0.4;
export const BLOOM_THRESHOLD = 0.75;
export const BLOOM_SMOOTHING = 0.1;

export const PARTICLE_BRIGHTNESS = 0.8;

/* ============================================================
   🎥 CAMERA FOCUS CONTROLS (EDIT THESE)
   ============================================================ */

export const FOCUS_DISTANCE = 55;
export const FOCUS_LERP_SPEED = 0.08;
export const TARGET_LERP_SPEED = 0.12;
export const RETURN_LERP_SPEED = 0.08;

export const DISABLE_AUTOROTATE_ON_FOCUS = true;

export const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 0, 72);
export const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

/* ============================================================
   🌌 SPIRAL GALAXY (EDIT THESE)
   ============================================================ */

export const GALAXY_Y = -90;
export const GALAXY_RADIUS = 220;
export const GALAXY_COUNT = 14000;
export const GALAXY_ARMS = 4;
export const GALAXY_SPIN = 2.4;
export const GALAXY_RANDOMNESS = 0.42;
export const GALAXY_THICKNESS = 10;
export const GALAXY_BRIGHTNESS = 0.55;

export const GALAXY_CORE_COLOR = "#FFFFFF";
export const GALAXY_ARM_COLOR = "#A78BFA";
export const GALAXY_DUST_COLOR = "#22D3EE";

/* ============================================================
   💫 PULSAR JET (EDIT THESE)
   Rises from the galaxy core, through the centre planet.
   ============================================================ */

export const PULSAR_BOTTOM = GALAXY_Y; // starts at the spiral galaxy below
export const PULSAR_TOP = 150; // fades out before it gets here
export const PULSAR_PARTICLES = 2200;
export const PULSAR_SPREAD = 5; // how wide the particle stream opens
export const PULSAR_CORE_RADIUS = 0.7; // thickness of the solid beam
export const PULSAR_PULSE_SPEED = 5; // how fast the bright bands climb
export const PULSAR_BRIGHTNESS = 1.0;

export const PULSAR_COLOR = "#7DD3FC";
export const PULSAR_CORE_COLOR = "#E0F2FE";
