// src/planets/challenge-platform/tuning.js
// Every colour and number of the Challenge Platform page's scene: a space
// station being built in orbit over an amber world. Lengths are in metres,
// times in seconds. What each part of the station stands for, and whether it
// is built yet, is in parts.js.

/* ============================================================
   🎨 PALETTE (EDIT THESE)
   Amber is what is built and lit. Steel blue is what is drawn
   but not built. White-hot is only for welding.
   ============================================================ */

export const COLORS = {
  ground: "#03060C", // the dark everything hangs in
  amber: "#FBBF24", // the planet's own colour: lamps, built lines
  amberPale: "#FCD34D",
  steel: "#8FB4D9", // blueprint lines, planned parts
  steelPale: "#C9DDF2",
  hull: "#3B4454", // plating
  hullDark: "#222834", // the dock's girders, the ships' hulls
  window: "#FFD98A", // lit windows
  weld: "#FFF3D6", // a weld, at its hottest
  text: "#F1F5FB",
};

// The colours a scan or a team's entry can take. One is picked afresh each
// time, never the one before.
export const SIGNALS = ["#7DD3FC", "#5EEAD4", "#C4B5FD", "#FDA4AF", "#BEF264"];

/* ============================================================
   🎥 CAMERA (EDIT THESE)
   ============================================================ */

export const CAMERA_FOV = 42;
export const CAMERA_POSITION = [-5, 7.5, 43];
export const CAMERA_TARGET = [0, -0.5, 0]; // the point the camera orbits
export const CAMERA_MIN_DISTANCE = 24;
export const CAMERA_MAX_DISTANCE = 72;
// How far it may tilt, in degrees from straight above.
export const CAMERA_MIN_POLAR = 48;
export const CAMERA_MAX_POLAR = 102;
// How far it may swing to either side, in degrees.
export const CAMERA_MAX_AZIMUTH = 75;
// On a screen narrower than this shape (width over height) the camera backs
// off, so the whole station still fits.
export const CAMERA_FIT_ASPECT = 1.55;

export const CLICK_SLOP = 6; // pixels the pointer may move and still count as a click
export const NARROW_WIDTH = 700; // pixels; narrower screens get the lighter scene
// A frame rate at or under this is a tab that was asleep, not a slow machine.
export const SLEEPING_TAB_FPS = 10;

/* ============================================================
   💡 LIGHT (EDIT THESE)
   The sun is behind the world, so the station is lit from the
   back and from below, by the light the world throws up.
   ============================================================ */

// The way to the sun. It is kept below the world's edge as the camera sees
// it (the middle number under 0), so the world shows its night side with day
// only along its far limb.
export const SUN_DIRECTION = [-0.4, -0.12, -0.9];
export const SUN_COLOR = "#FFE7C2";
export const SUN_STRENGTH = 2.1;
export const FILL_STRENGTH = 0.5; // the even light with no direction
export const WORLD_GLOW_STRENGTH = 1.0; // the amber light from below
// The yard's own work lights: cool, from the front and above, so the near
// sides of things have a shape. 0 for a station seen only against the light.
export const WORK_LIGHT_DIRECTION = [-0.45, 0.6, 0.8];
export const WORK_LIGHT_COLOR = "#CFE0FF";
export const WORK_LIGHT_STRENGTH = 0.85;
export const LAMP_BRIGHTNESS = 2.4; // of a lamp; over 1 so that it glows
export const WINDOW_BRIGHTNESS = 1.5;
export const LAMP_BLINK_EVERY = 2.6; // seconds between blinks of a running light

/* ============================================================
   🛰️ STATION (EDIT THESE)
   Where each part is. The spine runs left to right.
   ============================================================ */

export const SPINE_LENGTH = 27;
export const SPINE_WIDTH = 0.5;

export const HUB_RADIUS = 2.3; // the core hub, at the middle of the spine
export const HUB_LENGTH = 4.4;

export const SOCKET_COUNT = 8; // module sockets round the hub
export const SOCKET_RING_RADIUS = 4.5;
export const SOCKET_SIZE = [1.7, 1.25, 1.25]; // along the spine, outward, round

export const OFFICE_SPOT = [-7.6, 2.6, 0]; // the drafting office
export const OFFICE_SIZE = [3.6, 2.4, 2.6];

export const GATE_SPOT = [-13.2, 0, 0]; // the inspection gate, on the spine's end
export const GATE_RADIUS = 2.5;
export const GATE_TUBE = 0.22;
export const GATE_LAMPS = 12; // lamps round it, lit in turn

export const BAY_SPOT = [8.2, 0, 0]; // the database bay
export const BAY_RADIUS = 2.7;
export const BAY_HEIGHT = 5.4;
export const PLATE_COLUMNS = 8; // plates round the bay
export const PLATE_ROWS = 3; // and up it
// How many of the bay's plates are on when the page opens. Raise it as the
// real schema fills in; PLATE_COLUMNS * PLATE_ROWS is all of them.
export const PLATES_AT_START = 9;
export const PLATE_GAP = 0.06; // the seam between two plates

export const SHELL_SPOT = [-1, -6.3, 1.5]; // the app shell, under the hub
export const SHELL_RADIUS = 4.3;
export const SHELL_HEIGHT = 1.1;
export const PORT_REACH = 2.1; // how far a docking port stands out from the shell
export const PORT_RADIUS = 0.62;
// The ports fan out over the front of the shell: the angle, in degrees, from
// the first to the last.
export const PORT_FAN = 150;

export const CARGO_SPOT = [13.4, -4.6, 1]; // the cargo dock
export const CARGO_SIZE = [4.2, 2.6, 3.2];

export const DEPOT_SPOT = [14.6, 5.4, 2.6]; // where the drones fetch plates

/* ============================================================
   🏗️ DRY DOCK AND FLEET (EDIT THESE)
   The cage the station is built in, and the eight finished
   ships moored along its back rail: one for each other planet
   of the galaxy, with a lamp in that planet's colour.
   ============================================================ */

export const DOCK_SIZE = [36, 19, 17]; // along, up, across
export const DOCK_SPOT = [0.4, -0.6, 0];
export const DOCK_GIRDER = 0.16; // how thick its girders are

export const FLEET_RAIL_HEIGHT = 7.4; // above the dock's middle
export const FLEET_RAIL_BACK = -7.6; // behind it
export const FLEET_SPACING = 4.1;
export const SHIP_LENGTH = 1.9;
export const SHIP_LAMP_SIZE = 0.13;
export const SHIP_BOB = 0.12; // how far each rises and falls at its mooring

/* ============================================================
   🔥 WELDING (EDIT THESE)
   A click on the database bay sends a drone for a plate.
   ============================================================ */

export const DRONE_COUNT = 3; // drones on their rounds
export const DRONE_SIZE = 0.34;
export const DRONE_ROUND_TIME = 46; // seconds for one round of the dock
export const WELD_FETCH_TIME = [1.7, 2.4]; // [least, most] seconds from depot to bay
export const WELD_TIME = 1.1; // seconds the weld burns
export const WELD_RETURN_TIME = 1.8;
export const WELD_SWING = [3.5, 8]; // how far a drone's path bows out, least and most
export const PLATE_COOL_TIME = 5; // seconds a fresh plate takes to stop glowing
export const SPARKS_PER_WELD = 70;
export const SPARK_SLOTS = 280; // sparks alive at once, over all welds
export const SPARK_SPEED = [1.2, 5.5];
export const SPARK_LIFE = [0.5, 1.5];
export const SPARK_SIZE = 0.16;
// Once every plate is on, the bay stays whole this long, then goes back to
// where the real build stands.
export const FULL_HOLD_TIME = 9;
export const UNPLATE_EVERY = 0.22; // seconds between plates coming off

/* ============================================================
   📡 SCANNING (EDIT THESE)
   A click on a part sweeps it with a ring of light.
   ============================================================ */

export const SCAN_TIME = 1.5;
export const SCAN_RING_WIDTH = 0.07;
export const SCAN_MARGIN = 1.15; // the ring stands this far off the part, as a multiple
export const FLARE_TIME = 1.4; // seconds a part stays lit after it is scanned or reached
export const HOVER_BOOST = 0.9; // how much a part's lines brighten under the pointer
export const TAG_TIME = 8; // seconds a clicked part stays named

/* ============================================================
   📐 BLUEPRINT VIEW (EDIT THESE)
   A click on the drafting office turns the station into a
   drawing, a wipe passing across it.
   ============================================================ */

export const WIPE_TIME = 2.2;
export const WIPE_REACH = 25; // how far from the middle the wipe starts and ends
export const WIPE_FRAME = [54, 34]; // the frame of light at the wipe's edge (0 wide for none)
export const GRID_SIZE = [72, 44]; // the drafting grid behind the station
export const GRID_STEP = 2;
export const GRID_BACK = -11; // how far behind the station it stands
export const GRID_OPACITY = 0.11;
export const LABEL_SIZE = 0.62;
// How strongly each kind of line is drawn: [in the usual view, in the drawing].
export const LINE_STRENGTH = {
  built: [0.2, 1.0],
  building: [0.6, 1.0],
  planned: [0.42, 0.95],
  launched: [0.16, 0.8], // the moored ships
  dock: [0, 0.3], // the cage round the station
};

/* ============================================================
   🚀 FOLLOWING AN ENTRY (EDIT THESE)
   A click on a docking port sends a team's entry through the
   station. The steps are in parts.js.
   ============================================================ */

export const ENTRY_TIME = 13; // seconds for the whole trip
export const ENTRY_TRAIL = 26; // points in the light's tail
export const ENTRY_TRAIL_LENGTH = 0.06; // the tail, as a share of the trip
export const ENTRY_SIZE = 0.5;
export const UPLOAD_TIME = 2.6; // seconds the upload takes to reach the cargo dock
export const ENTRY_WANDER = 0.9; // how far the route strays, so no two trips match

/* ============================================================
   🌍 WORLD AND SKY (EDIT THESE)
   ============================================================ */

export const WORLD_RADIUS = 76;
export const WORLD_SPOT = [10, -101, -25];
export const WORLD_DAY = "#E8A23A"; // where the sun reaches it
export const WORLD_NIGHT = "#150C04";
// How gently day gives way to night across the world: 0.1 for a sharp line,
// 0.5 for a long dusk.
export const WORLD_DUSK = 0.42;
export const WORLD_BAND = "#7A4A16"; // its cloud bands
export const WORLD_BRIGHTNESS = 0.6; // kept low: the world is not to dazzle
export const WORLD_AIR = "#FFB648"; // the line of air along its edge
export const WORLD_AIR_STRENGTH = 0.55;
export const WORLD_TURN_SPEED = 0.004; // radians a second
export const STAR_COUNT = 2600;
export const STAR_COUNT_LOW = 1200;

/* ============================================================
   ✨ GLOW (EDIT THESE)
   ============================================================ */

export const BLOOM_INTENSITY = 0.62; // kept low: the scene is meant to be calm
export const BLOOM_THRESHOLD = 0.55;
export const BLOOM_SMOOTHING = 0.25;
export const VIGNETTE_DARKNESS = 0.6;
