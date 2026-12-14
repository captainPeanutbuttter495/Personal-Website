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

export const CAMERA_FOV = 60;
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
   Two jets from the galaxy core: one up through the centre
   planet, one straight down.
   ============================================================ */

export const PULSAR_BOTTOM = GALAXY_Y; // both jets start at the spiral galaxy below
export const PULSAR_TOP = 150; // the upper jet fades out before it gets here
// The lower jet fades out before it gets here. As written it is as long as
// the upper one; a value nearer GALAXY_Y makes it shorter.
export const PULSAR_DOWN_END = GALAXY_Y - (PULSAR_TOP - GALAXY_Y);
export const PULSAR_PARTICLES = 2200; // in each jet
export const PULSAR_SPREAD = 5; // how wide the particle stream opens
export const PULSAR_CORE_RADIUS = 0.7; // thickness of the solid beam
export const PULSAR_PULSE_SPEED = 5; // how fast the bright bands leave the core
export const PULSAR_BRIGHTNESS = 1.0;

export const PULSAR_COLOR = "#7DD3FC";
export const PULSAR_CORE_COLOR = "#E0F2FE";

/* ============================================================
   🪨 ASTEROID BELT (EDIT THESE)
   Between the projects ring and the courses ring.
   ============================================================ */

export const BELT_RADIUS = (PROJECTS_RING_RADIUS + COURSES_RING_RADIUS) / 2;
export const BELT_WIDTH = 34; // edge to edge; keep it clear of both rings' planets
export const BELT_HEIGHT = 5; // how far rocks stray above and below the plane
export const BELT_ORBIT_SPEED = 0.012; // radians per second

export const BELT_ROCK_COUNT = 380;
export const BELT_ROCK_MIN_SIZE = 0.35;
export const BELT_ROCK_MAX_SIZE = 2.2;
export const BELT_ROCK_TUMBLE_SPEED = 0.5; // fastest spin, radians per second
export const BELT_ROCK_COLOR = "#8A7F78"; // each rock is a little lighter or darker
export const BELT_LIGHT_INTENSITY = 5; // light from the centre planet on the rocks

export const BELT_DUST_COUNT = 2200;
export const BELT_DUST_BRIGHTNESS = 0.35;
export const BELT_DUST_COLOR = "#C4B5FD";

/* ============================================================
   ☄️ COMET (EDIT THESE)
   Every so often a group of comets makes a slow pass round the
   centre, above or below the rings, each from its own
   direction, tails trailing behind them.
   ============================================================ */

export const COMET_FIRST_DELAY = 8; // seconds after the page loads
export const COMET_GAP_MIN = 20; // seconds from one group to the next, shortest
export const COMET_GAP_MAX = 50; // and longest
export const COMET_GROUP_MIN = 7; // comets in a group, fewest
export const COMET_GROUP_MAX = 7; // and most
export const COMET_GROUP_STAGGER = 8; // seconds, the most between comets of one group
export const COMET_PASS_DURATION = 18; // seconds for one pass, end to end

export const COMET_RANGE = 600; // how far out a pass starts and ends
// Closest it comes to the centre: anywhere inside the outer ring. Keep the
// near end clear of the pulsar jet.
export const COMET_CLOSEST_MIN = 30;
export const COMET_CLOSEST_MAX = COURSES_RING_RADIUS;
// How far above or below the rings it flies.
export const COMET_HEIGHT_MIN = 35;
export const COMET_HEIGHT_MAX = 70;
// How much it climbs or sinks along a pass. Keep it at least 20 less than
// COMET_HEIGHT_MIN, so the comet stays clear of the planets and their labels.
export const COMET_LEAN = 15;

export const COMET_TAIL_LENGTH = 95; // near the centre; shorter far out
export const COMET_TAIL_SPREAD = 7; // how wide the tail opens at its end
export const COMET_TAIL_CURVE = 0.22; // how far the tail's end bends away from the centre planet
export const COMET_TAIL_FLOW = 0.25; // how fast particles stream down the tail
export const COMET_PARTICLES = 1600;
export const COMET_COMA_RADIUS = 2.6; // the glowing cloud round the head
export const COMET_HEAD_SIZE = 9;
export const COMET_BRIGHTNESS = 1.0;

export const COMET_HEAD_COLOR = "#E0F2FE";
export const COMET_TAIL_COLOR = "#7DD3FC";

/* ============================================================
   🌙 MOONS (EDIT THESE)
   One small moon per section of a planet's page. Clicking a
   moon of the focused planet opens the page at that section.
   ============================================================ */

export const MOON_RADIUS = 1.5;
export const MOON_PARTICLES = 220;
export const MOON_PARTICLE_SIZE = 1.3;
export const MOON_BRIGHTNESS = 0.85;
export const MOON_TINT = 0.45; // 0 = the planet's colour, 1 = white
export const MOON_HOVER_BOOST = 1.7; // how much a moon brightens under the pointer

// Orbits are spread between these distances from the planet's centre.
// Keep the far one short of the asteroid belt.
export const MOON_ORBIT_MIN = 14.5;
export const MOON_ORBIT_MAX = 20;
export const MOON_ORBIT_SPEED = 0.16; // radians per second, nearest moon; farther ones are slower
export const MOON_ORBIT_TILT = 0.35; // radians; the most an orbit leans out of the ring's plane
export const MOON_SPIN_SPEED = 0.4; // radians per second, on its own axis

export const MOON_LABEL_FONT_SIZE = 0.8;
export const MOON_HIT_SCALE = 1.8; // clickable area, as a multiple of the moon's radius

/* ============================================================
   🕳️ BLACK HOLE PLANET (EDIT THESE)
   A planet with look: "black-hole" in the registry is drawn as
   a small black hole instead of a ball of particles.
   ============================================================ */

// The dark ball in the middle. Keep it under WARP_END_DISTANCE, or the warp
// dive ends inside it.
export const BH_PLANET_CORE_RADIUS = 2.6;
// The disk. Keep the outer edge short of MOON_ORBIT_MIN, clear of the moons.
export const BH_PLANET_DISK_INNER = 3.5;
export const BH_PLANET_DISK_OUTER = 10.5;
export const BH_PLANET_DISK_THICKNESS = 0.7; // at the rim; thinner near the core
export const BH_PLANET_DISK_PARTICLES = 2600;
export const BH_PLANET_HALO_PARTICLES = 220; // the thin ring hugging the core
export const BH_PLANET_TILT = [0.5, 0, 0.28]; // radians; how the disk leans
export const BH_PLANET_SPIN = 0.6; // radians per second at the inner edge
export const BH_PLANET_HOT_COLOR = "#FFF1D6"; // inner disk; the rim is the planet's colour

/* ============================================================
   🟩 CODE PLANET (EDIT THESE)
   A planet with look: "matrix" in the registry is drawn as a
   ball of code glyphs, with drops of light running down it.
   ============================================================ */

// The glyphs sit on a grid over the ball: this many round its middle, and
// this many from top to bottom.
export const CODE_PLANET_COLUMNS = 52;
export const CODE_PLANET_ROWS = 30;
export const CODE_PLANET_GLYPH_SIZE = 3.6; // against 2.6 to 4.6 for an ordinary planet's particles
export const CODE_PLANET_FALL_SPEED = 7; // glyphs per second
export const CODE_PLANET_DROP_GAP = 18; // glyphs from one drop to the next down a column
export const CODE_PLANET_TAIL = 11; // glyphs a drop's tail is long
export const CODE_PLANET_BASE_GLOW = 0.35; // how bright a glyph is with no drop on it
export const CODE_PLANET_HEAD_COLOR = "#E6FFEA"; // the leading glyph of a drop; the rest is the planet's colour
export const CODE_PLANET_TURN_SPEED = 0.09; // radians per second

/* ============================================================
   🌸 PETAL PLANET (EDIT THESE)
   A planet with look: "sakura" in the registry is drawn as a
   ball of cherry blossom petals, shedding a few as it turns.
   ============================================================ */

export const PETAL_PLANET_PETALS = 1000; // on the ball
export const PETAL_PLANET_PETAL_SIZE = 4.4; // against 2.6 to 4.6 for an ordinary planet's particles
export const PETAL_PLANET_PALE_COLOR = "#FFF1F5"; // some petals are nearer this than the planet's colour
export const PETAL_PLANET_TURN_SPEED = 0.09; // radians per second

export const PETAL_PLANET_DRIFTERS = 46; // petals adrift at once
// How far a petal drifts before it has faded, as a share of the planet's
// radius. Keep the planet's radius times (1 + this) short of MOON_ORBIT_MIN,
// clear of the moons.
export const PETAL_PLANET_DRIFT_REACH = 0.45;
export const PETAL_PLANET_DRIFT_TIME = 9; // seconds one takes, give or take

/* ============================================================
   🔮 KALEIDOSCOPE PLANET (EDIT THESE)
   A planet with look: "kaleidoscope" in the registry is drawn
   as a ball of particles whose colours are folded into
   mirrored wedges round its axis and never stop changing,
   with a faint rainbow ring round it.
   ============================================================ */

export const KALEIDOSCOPE_PLANET_PARTICLES = 3200; // on the ball
export const KALEIDOSCOPE_PLANET_PARTICLE_SIZE = 3.6; // against 2.6 to 4.6 for an ordinary planet's particles
export const KALEIDOSCOPE_PLANET_FOLDS = 6; // mirrored wedges round the axis
export const KALEIDOSCOPE_PLANET_FLOW_SPEED = 0.14; // how fast the pattern moves over the ball
export const KALEIDOSCOPE_PLANET_COLOUR_SPEED = 0.05; // turns of the spectrum per second
export const KALEIDOSCOPE_PLANET_TURN_SPEED = 0.09; // radians per second

export const KALEIDOSCOPE_PLANET_HALO_PARTICLES = 700;
// The ring's inner and outer edge, as multiples of the planet's radius. Keep
// the planet's radius times the second short of MOON_ORBIT_MIN, clear of the
// moons.
export const KALEIDOSCOPE_PLANET_HALO_REACH = [1.22, 1.45];
export const KALEIDOSCOPE_PLANET_HALO_BRIGHTNESS = 0.45; // against 1 for the ball
export const KALEIDOSCOPE_PLANET_HALO_TILT = 0.45; // radians the ring leans

/* ============================================================
   🌊 OCEAN PLANET (EDIT THESE)
   A planet with look: "ocean" in the registry is drawn as a
   world of water under drifting cloud, with a thin shell of
   air glowing round it.
   ============================================================ */

export const OCEAN_PLANET_PARTICLES = 3600; // on the ball
export const OCEAN_PLANET_PARTICLE_SIZE = 3.6; // against 2.6 to 4.6 for an ordinary planet's particles
export const OCEAN_PLANET_DEEP_COLOR = "#0B3FA8"; // deep water; the shallows are the planet's colour
export const OCEAN_PLANET_CLOUD_COLOR = "#F4F8FF";
export const OCEAN_PLANET_CLOUD_COVER = 0.55; // 0 = clear skies, 1 = all cloud
export const OCEAN_PLANET_CLOUD_SPEED = 0.07; // how fast the clouds slide round
export const OCEAN_PLANET_GLINT = 1.2; // the light caught on the water
export const OCEAN_PLANET_TURN_SPEED = 0.07; // radians per second

export const OCEAN_PLANET_AIR_PARTICLES = 900;
// The shell of air's inner and outer edge, as multiples of the planet's
// radius. Keep the planet's radius times the second short of
// SATELLITE_ORBIT_RADIUS.
export const OCEAN_PLANET_AIR_REACH = [1.06, 1.2];
export const OCEAN_PLANET_AIR_COLOR = "#7DD3FC";
export const OCEAN_PLANET_AIR_BRIGHTNESS = 0.4; // against 1 for the ball

/* ============================================================
   👾 PIXEL PLANET (EDIT THESE)
   A planet with look: "pixel-world" in the registry is drawn
   as a ball of square pixels, like the map of a 16-bit game
   wrapped round a globe, with tiny pixel birds circling it.
   ============================================================ */

export const PIXEL_PLANET_ROWS = 30; // pixels from pole to pole: fewer makes them chunkier
export const PIXEL_PLANET_SEED = 12; // change it for a different map
export const PIXEL_PLANET_SEA = 0.5; // share of the world under water, roughly
export const PIXEL_PLANET_COLORS = {
  deep: "#1E46B8",
  shallow: "#3F86E8",
  sand: "#EAD78C",
  grass: "#5FC25C",
  forest: "#2C8A4C",
  rock: "#9A8F84",
  snow: "#F4F8FF",
};
export const PIXEL_PLANET_TURN_SPEED = 0.1; // radians per second

export const PIXEL_PLANET_BIRDS = 5; // drawn in the planet's own colour
// How far out they circle, as a multiple of the planet's radius. Keep the
// planet's radius times this short of MOON_ORBIT_MIN, clear of the moons.
export const PIXEL_PLANET_BIRD_ORBIT = 1.3;
export const PIXEL_PLANET_BIRD_SIZE = 1.7; // world units across
export const PIXEL_PLANET_BIRD_SPEED = 0.45; // radians per second

/* ============================================================
   🕸️ NETWORK PLANET (EDIT THESE)
   A planet with look: "network" in the registry is drawn as a
   dark ball wrapped in a web of linked lights, with pulses
   running along the links and a glow of the planet's own
   colour round its edge.
   ============================================================ */

export const NETWORK_PLANET_NODES = 46; // lights on the ball
export const NETWORK_PLANET_LINKS_EACH = 3; // each light is joined to this many of its nearest
export const NETWORK_PLANET_LINK_POINTS = 14; // points a link is drawn with
export const NETWORK_PLANET_NODE_SIZE = 6.5; // against 2.6 to 4.6 for an ordinary planet's particles
export const NETWORK_PLANET_LINK_SIZE = 2.2;
export const NETWORK_PLANET_LINK_GLOW = 0.32; // how bright a link is with no pulse on it
export const NETWORK_PLANET_PULSE_SPEED = 0.3; // trips along a link per second, give or take
// The lights and links take these in turn: the Hub's cyan, wisteria and sky.
export const NETWORK_PLANET_COLORS = ["#4ECDC4", "#B79BF2", "#C7D9F1"];
export const NETWORK_PLANET_BALL_COLOR = "#121316"; // the Hub's onyx
export const NETWORK_PLANET_RIM = 1.5; // the planet's colour along the ball's edge
// How far out the glow round the ball reaches, as a multiple of the
// planet's radius. Keep the planet's radius times this short of
// MOON_ORBIT_MIN, clear of the moons.
export const NETWORK_PLANET_HALO_REACH = 1.28;
export const NETWORK_PLANET_HALO_BRIGHTNESS = 0.7;
export const NETWORK_PLANET_TURN_SPEED = 0.09; // radians per second

/* ============================================================
   🏐 PULSE PLANET (EDIT THESE)
   A planet with look: "pulse" in the registry is drawn as a
   volleyball with a pulse: a dark ball with glowing seams that
   swells in two quick beats and rests, and a heartbeat trace
   circling it as a ring.
   ============================================================ */

export const PULSE_PLANET_BALL_COLOR = "#050D15";
export const PULSE_PLANET_SEAM_BRIGHTNESS = 1.15; // of the seams, in the planet's colour
export const PULSE_PLANET_SEAM_WIDTH = 0.022; // 0.04 for heavier seams
export const PULSE_PLANET_RIM = 1.1; // the planet's colour along the ball's edge
export const PULSE_PLANET_BPM = 54; // beats a minute
export const PULSE_PLANET_SWELL = 0.045; // how much it grows on a beat (0 for none)
export const PULSE_PLANET_TURN_SPEED = 0.11; // radians per second
// How far out the glow round the ball reaches, as a multiple of its radius.
export const PULSE_PLANET_HALO_REACH = 1.22;
export const PULSE_PLANET_HALO_BRIGHTNESS = 0.5;

// The ring. Keep the planet's radius times its reach, and a little more for
// the height of the trace, short of MOON_ORBIT_MIN, clear of the moons.
export const PULSE_PLANET_RING_REACH = 1.4;
export const PULSE_PLANET_RING_HEIGHT = 0.16; // how tall a beat stands, as a share of the radius
export const PULSE_PLANET_RING_BEATS = 5; // beats drawn round the ring
export const PULSE_PLANET_RING_POINTS = 900;
export const PULSE_PLANET_RING_SIZE = 3.2; // against 2.6 to 4.6 for an ordinary planet's particles
export const PULSE_PLANET_RING_SPEED = 0.22; // laps a second the bright head makes
export const PULSE_PLANET_RING_COLOR = "#FF6384"; // the dashboard's heart-rate line

/* ============================================================
   🏗️ HALF-BUILT PLANET (EDIT THESE)
   A planet with look: "half-built" in the registry is drawn as
   a world still under construction: part of it plated in the
   planet's colour, the rest an open frame with its core showing
   through, and welding sparks along the edge between, where
   plates go on, cool, and come off again.
   ============================================================ */

export const HALF_BUILT_PLANET_COLUMNS = 18; // plates round it
export const HALF_BUILT_PLANET_ROWS = 9; // and from pole to pole
// How much of it is plated: -1 for none, 0 for half, 1 for all.
export const HALF_BUILT_PLANET_LEVEL = 0.05;
export const HALF_BUILT_PLANET_RAGGED = 0.55; // how uneven the edge of the plating is (0 for a clean line)
export const HALF_BUILT_PLANET_AXIS = [0.3, 1, 0.25]; // the plating goes on from the far end of this
export const HALF_BUILT_PLANET_SEAM_WIDTH = 0.07; // of a seam, as a share of a plate
export const HALF_BUILT_PLANET_PLATE_BRIGHTNESS = 0.14; // of the plating, in the planet's colour
export const HALF_BUILT_PLANET_SEAM_BRIGHTNESS = 0.7; // of the seams between plates
export const HALF_BUILT_PLANET_RIM = 0.75; // the planet's colour along the plating's edge
export const HALF_BUILT_PLANET_LATTICE_COLOR = "#8FB4D9"; // the bare frame: blueprint blue
export const HALF_BUILT_PLANET_LATTICE_BRIGHTNESS = 0.5;
export const HALF_BUILT_PLANET_CORE_SIZE = 0.52; // the core, as a share of the radius
export const HALF_BUILT_PLANET_CORE_BRIGHTNESS = 0.3;
// The plates at the edge of the plating are the ones being fitted: how far
// past the edge that goes, and how many seconds one takes to go on, cool
// and come off again.
export const HALF_BUILT_PLANET_WORK_BAND = 0.22;
export const HALF_BUILT_PLANET_WORK_EVERY = 16;
export const HALF_BUILT_PLANET_SPARK_SIZE = 5; // against 2.6 to 4.6 for an ordinary planet's particles
export const HALF_BUILT_PLANET_SPARK_COLOR = "#FFF3D6"; // a weld, at its hottest
export const HALF_BUILT_PLANET_TURN_SPEED = 0.1; // radians per second
// How far out the glow round the ball reaches, as a multiple of the
// planet's radius. Keep the planet's radius times this short of
// MOON_ORBIT_MIN, clear of the moons.
export const HALF_BUILT_PLANET_HALO_REACH = 1.2;
export const HALF_BUILT_PLANET_HALO_BRIGHTNESS = 0.45;
export const HALF_BUILT_PLANET_SEED = 9; // another number for another pattern of plates

/* ============================================================
   🛰️ SATELLITE (EDIT THESE)
   A small satellite in orbit round the centre planet.
   ============================================================ */

export const SATELLITE_ORBIT_RADIUS = 16.5; // from the planet's centre
export const SATELLITE_ORBIT_SPEED = 0.22; // radians per second
// How the orbit leans, in radians. Keep it well short of upright, or the
// satellite passes through the pulsar jet.
export const SATELLITE_ORBIT_TILT = [0.42, 0, 0.18];
export const SATELLITE_SIZE = 1.0; // 1 = a body about one unit across
export const SATELLITE_BODY_COLOR = "#E8C66A"; // gold foil
export const SATELLITE_PANEL_COLOR = "#3B82F6"; // its two solar wings
export const SATELLITE_BRIGHTNESS = 0.9;
export const SATELLITE_BLINK_COLOR = "#FF5A5A";
export const SATELLITE_BLINK_EVERY = 1.6; // seconds between blinks of its light

/* ============================================================
   ☁️ NEBULA BACKDROP (EDIT THESE)
   Soft gas clouds far behind the stars.
   ============================================================ */

export const NEBULA_RADIUS = 1500; // only needs to be inside the camera's far plane
export const NEBULA_BRIGHTNESS = 0.22;
export const NEBULA_COVERAGE = 0.5; // higher = fewer, smaller clouds
export const NEBULA_SCALE = 1.6; // higher = smaller cloud features
export const NEBULA_OCTAVES = 4; // detail; lower is cheaper
export const NEBULA_DRIFT_SPEED = 0.004; // radians per second

export const NEBULA_COLOR_A = "#A78BFA"; // violet, matches the galaxy arms
export const NEBULA_COLOR_B = "#22D3EE"; // cyan, matches the galaxy dust
export const NEBULA_COLOR_C = "#DB2777"; // magenta accent

/* ============================================================
   ✨ CONSTELLATIONS (EDIT THESE)
   Star figures in the far sky. The figures themselves (which
   stars, where in the sky) are listed in Constellations.jsx.
   ============================================================ */

export const CONSTELLATION_DISTANCE = 700; // behind the starfield, inside the nebula
export const CONSTELLATION_SIZE = 55; // world units per unit of a figure's sketch
export const CONSTELLATION_DRIFT_SPEED = 0.01; // radians per second, same as the stars

export const CONSTELLATION_STAR_SIZE = 11; // pixels, for a star of brightness 1
export const CONSTELLATION_STAR_BRIGHTNESS = 1.1;
export const CONSTELLATION_STAR_COLOR = "#E0F2FE";

export const CONSTELLATION_LINE_WIDTH = 1.2; // pixels
export const CONSTELLATION_LINE_OPACITY = 0.4;
export const CONSTELLATION_LINE_COLOR = "#A5B4FC";

/* ============================================================
   🚀 WARP JUMP (EDIT THESE)
   Plays when a planet page is opened, and in reverse on the
   way back to the galaxy.
   ============================================================ */

export const WARP_OUT_DURATION = 1.3; // seconds, opening a planet
export const WARP_IN_DURATION = 1.0; // seconds, dropping back into the galaxy
export const WARP_FOV = 105; // field of view at full warp

// The flash builds between these points of the outward jump (0 to 1).
export const WARP_FLASH_START = 0.55;
export const WARP_FLASH_FULL = 0.92;

export const WARP_END_DISTANCE = 4; // how close to the planet's centre the dive ends
export const WARP_RETURN_PULLBACK = 140; // how far back the return starts

export const WARP_STREAK_COUNT = 900;
export const WARP_STREAK_LENGTH = 160; // at full warp
export const WARP_STREAK_SPEED = 420; // world units per second at full warp
export const WARP_STREAK_BRIGHTNESS = 1.6;
// The streaks fill a tube around the line of sight.
export const WARP_TUNNEL_INNER = 5;
export const WARP_TUNNEL_OUTER = 80;
export const WARP_TUNNEL_DEPTH = 500;
