// src/planets/coaching-dashboard/tuning.js
// Every colour and number of the Coaching Dashboard page's scene: a
// volleyball court at night that is also a scan room. Lengths are in metres.
// The colours are the real dashboard's own, read from its source.

/* ============================================================
   🎨 PALETTE (EDIT THESE)
   ============================================================ */

export const COLORS = {
  ground: "#03070D", // the dark everything stands in
  teal: "#2DD4BF", // the dashboard's accent: court lines, the athlete
  tealPale: "#5EEAD4", // the smart shirt's threads
  ice: "#DFFBF6", // sensors, the ball
  heart: "#FF6384", // the dashboard's heart-rate line
  breath: "#7DD3FC",
  claude: "#E8956D", // the warm tone of the core
  slate: "#64748B", // seats, quiet labels
  text: "#F8FAFC",

  // Sleep stages, as the dashboard draws them.
  awake: "#F97316",
  rem: "#A78BFA",
  lightSleep: "#60A5FA",
  deepSleep: "#6366F1",

  // Training zones, in the dashboard's status colours.
  easy: "#22C55E",
  fatBurn: "#FACC15",
  cardio: "#F97316",
  peak: "#EF4444",
};

// The colours a scan, a ripple or a packet of readings can take. One is
// picked afresh every time, never the one before.
export const SIGNALS = [
  COLORS.teal,
  COLORS.breath,
  COLORS.heart,
  COLORS.rem,
  COLORS.fatBurn,
];

/* ============================================================
   🎥 CAMERA (EDIT THESE)
   ============================================================ */

export const CAMERA_FOV = 42;
export const CAMERA_POSITION = [0, 9.5, 24];
export const CAMERA_TARGET = [0, 0.6, -0.5]; // the point the camera orbits
export const CAMERA_MIN_DISTANCE = 10;
export const CAMERA_MAX_DISTANCE = 40;
// How far it may tilt, in degrees from straight above.
export const CAMERA_MIN_POLAR = 38;
export const CAMERA_MAX_POLAR = 85;
// How far it may swing to either side, in degrees.
export const CAMERA_MAX_AZIMUTH = 62;
// On a screen narrower than this shape (width over height) the camera backs
// off, so the whole court still fits.
export const CAMERA_FIT_ASPECT = 1.6;

export const CLICK_SLOP = 6; // pixels the pointer may move and still count as a click
export const NARROW_WIDTH = 700; // pixels; narrower screens get the lighter scene
// A frame rate at or under this is a tab that was asleep, not a slow machine.
export const SLEEPING_TAB_FPS = 10;

/* ============================================================
   🏐 COURT (EDIT THESE)
   The net runs across the middle; the athlete has the left half.
   ============================================================ */

export const COURT_LENGTH = 18;
export const COURT_WIDTH = 9;
export const ATTACK_LINE = 3; // from the net
export const LINE_WIDTH = 0.06;
export const NET_TOP = 2.43; // men's height
export const NET_DEPTH = 1; // from its top edge to its bottom
export const FLOOR_SIZE = [40, 26]; // the ruled floor, along and across
export const GRID_MINOR = 0.5; // the small squares of the graph paper
export const GRID_MAJOR = 2.5; // every fifth line is heavier
export const GRID_OPACITY = 0.1; // of the small squares; the heavy lines are twice this
export const COURT_FILL = 0.042; // how lit the court itself is, inside its lines
export const FLOOR_POOL = 0.03; // the soft pool of light the court stands in (0 for none)
export const FLOOR_BEAT = 0.45; // how much the floor brightens with a heartbeat (0 for none)
export const BEAT_RING_SPEED = 7; // metres a second the ring from the athlete's feet spreads
export const BEAT_RING_REACH = 9; // how far it gets before it has faded

/* ============================================================
   ❤️ HEART AND BREATH (EDIT THESE)
   All of it is simulated: no reading here is anyone's.
   ============================================================ */

export const REST_BPM = 58;
export const MAX_BPM = 186;
export const ATHLETE_AGE = 21; // top heart rate is taken as 220 less this
export const REST_BREATHS = 14; // a minute
export const MAX_BREATHS = 40;
export const EFFORT_REST = 13; // seconds for effort to fall to about a third
export const BPM_RISE = 2.2; // seconds the heart takes to follow effort up
export const BPM_FALL = 5; // and down
// How much effort each answer to the ball costs (1 is flat out).
export const MOVE_EFFORT = { spike: 0.26, block: 0.19, dig: 0.15 };

/* ============================================================
   🧍 ATHLETE (EDIT THESE)
   ============================================================ */

export const ATHLETE_HOME = [-4.6, 0]; // where it waits: along, across
export const ATHLETE_HOME_DRIFT = 0.9; // how far from there it may settle after a rally
export const ATHLETE_POINTS = 2400;
export const ATHLETE_POINTS_LOW = 1400;
export const ATHLETE_POINT_SIZE = 0.034; // metres across
// The points lie many deep, and their light adds up: much over 0.4 and the
// figure fills in to a solid white shape instead of a cloud of points.
export const ATHLETE_GLOW = 0.3; // brightness of the body
export const SHIRT_GLOW = 0.24; // of the shirt's threads
export const THREAD_PULSE = 1.6; // how much brighter a thread is as a beat passes along it
export const SENSOR_SIZE = 0.06;
export const SENSOR_GLOW = 0.35; // of a sensor at rest; lit, it is several times this
export const SENSOR_FLARE_TIME = 1.2; // seconds a sensor stays lit
export const HEART_SIZE = 0.07; // the light in the chest
export const SPIKE_JUMP = 0.86; // metres off the floor
export const BLOCK_JUMP = 0.74;
export const ATHLETE_HIT_RADIUS = 0.75; // the unseen column that takes the pointer

/* ============================================================
   🏐 BALL AND RALLY (EDIT THESE)
   ============================================================ */

export const BALL_RADIUS = 0.105;
export const BALL_REST = [5.6, 2.15]; // where it hovers: along, height
export const BALL_REST_ACROSS = 2.4; // how far to either side it may re-form
export const BALL_HIT_RADIUS = 0.95; // the unseen ball that takes the pointer
export const BALL_GLOW = 1.5;
// Seconds the ball takes to reach the athlete, and to come back, by answer.
export const SERVE_TIME = { spike: 1.25, block: 0.9, dig: 1.05 };
export const RETURN_TIME = { spike: 0.6, block: 0.5, dig: 1.5 };
export const NET_CLEARANCE = 0.4; // the least the ball clears the net by
export const LANDING_MIN_GAP = 3; // a shot lands at least this far from the last
export const BOUNCE_TIME = 0.55;
export const REFORM_TIME = 0.7; // seconds the ball takes to come back to its place
export const RIPPLE_SPEED = 5.5; // metres a second
export const RIPPLE_REACH = [3.2, 5.5]; // how far one goes: [least, most]
export const RIPPLE_SLOTS = 6;
export const MARKS_KEPT = 8; // shot marks left on the floor; older ones fade out
export const MARK_RADIUS = 0.24;

/* ============================================================
   🩻 SCAN (EDIT THESE)
   ============================================================ */

export const SCAN_TIME = 1.5; // seconds a sweep takes
export const SCAN_WIDTH = 0.16; // of the lit band, metres
export const SCAN_GAIN = 3.2; // how much brighter the body is under it
export const SCAN_FRAME = 1.7; // width of the frame that sweeps

/* ============================================================
   📈 TRACE RIBBON (EDIT THESE)
   The band round the court that draws the vital in view.
   ============================================================ */

export const RIBBON_HALF = [11.2, 6.3]; // half its length and half its width
export const RIBBON_BASE = 0.12; // its lower edge above the floor
export const RIBBON_HEIGHT = 0.95;
export const RIBBON_LAP_TIME = 17; // seconds the head takes to go round
export const RIBBON_GAP = 0.035; // the erased stretch ahead of the head, as a share of the lap
export const RIBBON_SAMPLES = 2048;
export const RIBBON_LINE = 0.035; // thickness of the trace, as a share of the band's height
export const RIBBON_BAND_OPACITY = 0.04; // the faint band behind the trace
export const RIBBON_GLOW = 1.35;
export const NIGHT_LAPS = 1; // how many laps one night of sleep stages takes

/* ============================================================
   📟 SCOREBOARD (EDIT THESE)
   ============================================================ */

export const BOARD_SPOT = [0, 6.9, 0];
export const BOARD_SIZE = [4.8, 1.95, 0.36]; // wide, tall, deep
export const BOARD_FACE = "#040B14";

/* ============================================================
   🛰️ DATA PATH (EDIT THESE)
   Where each station hovers. What each one says is in stations.js.
   ============================================================ */

export const STATION_SPOTS = {
  phone: [-7.6, 2.7, -7.7],
  store: [-2.6, 2.7, -7.7],
  dashboard: [2.6, 2.7, -7.7],
  claude: [7.9, 3.7, -7.7],
  boracle: [-6.8, 5.2, -11.5], // off the line, and clear of the scoreboard
};
export const STATION_COLORS = {
  wearables: COLORS.tealPale,
  phone: COLORS.breath,
  store: COLORS.fatBurn,
  dashboard: COLORS.teal,
  claude: COLORS.claude,
  boracle: COLORS.rem,
};
export const STATION_SIZE = 1; // 1.3 for bigger stations
export const STATION_BOB = 0.09; // how far each rises and falls
export const STATION_HIT_RADIUS = 1.05;
export const STATION_FLARE_TIME = 1.3;
export const STATION_LABEL_SIZE = 0.3;
export const LINK_WIDTH = 0.07;
export const LINK_OPACITY = 0.3; // with no packet on it
export const LINK_LIFT = 0.22; // how high a link rises, as a share of its length
export const PLANNED_DASHES = 22; // dashes along a planned link
export const PACKET_SPEED = 6.5; // metres a second
export const PACKET_MIN_TIME = 0.5; // seconds on even the shortest link
export const PACKET_TAIL = 0.28; // its tail, as a share of the link
export const PACKET_SIZE = 0.3;
export const TAG_TIME = 7; // seconds a clicked station stays named

/* ============================================================
   🧠 CLAUDE (EDIT THESE)
   ============================================================ */

export const CORE_RADIUS = 0.62;
export const CORE_POINTS = 460;
export const CORE_RINGS = [0.95, 1.12, 1.3]; // their radii
export const CORE_RING_SPEED = 0.35; // radians a second at rest
export const CORE_GATHER_SPEED = 1.6; // while readings run in
export const CORE_THINK_SPEED = 3.4; // while it thinks
export const GATHER_TIME = 1.2; // seconds
export const THINK_TIME = [1.2, 2]; // [least, most]
export const DAYS_IN_WINDOW = 7;
export const DAYS_NEEDED = 4; // the real card is not written with fewer usable days
export const DAYS_AT_START = 3; // set to 7 to have a note from the first click
export const NOTE_TYPE_SPEED = 75; // characters a second

/* ============================================================
   🏟️ BACKDROP (EDIT THESE)
   ============================================================ */

export const SEAT_COUNT = 1500;
export const SEAT_COUNT_LOW = 700;
export const SEAT_OPACITY = 0.5;
export const HAZE_OPACITY = 0.07; // the glow low in the dark behind the stands (0 for none)
export const STAR_COUNT = 500;
export const STAR_COUNT_LOW = 250;

/* ============================================================
   ✨ GLOW (EDIT THESE)
   ============================================================ */

export const BLOOM_INTENSITY = 0.7; // kept low: the scene is meant to be calm
export const BLOOM_THRESHOLD = 0.32;
export const BLOOM_SMOOTHING = 0.3;
export const VIGNETTE_DARKNESS = 0.55;
