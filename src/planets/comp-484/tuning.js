// src/planets/comp-484/tuning.js
// Every number of the trip. The spiral bursts out of the origin toward the
// camera, which looks from +z toward -z. One value, the trip level, runs from
// 0 (sober) to 1 (the peak) and switches each effect on over its own stretch
// of that range.

/* ============================================================
   🎥 CAMERA (EDIT THESE)
   ============================================================ */

export const CAMERA_FOV = 60;
export const CAMERA_POSITION = [0, 0, 20];
export const CAMERA_TARGET = [0, 0, 0]; // the point the camera orbits
export const CAMERA_MIN_DISTANCE = 9;
export const CAMERA_MAX_DISTANCE = 34;
// How far the camera may swing over the top and underneath, in degrees from
// straight above.
export const CAMERA_MIN_POLAR = 40;
export const CAMERA_MAX_POLAR = 140;
// How far it may swing to either side, in degrees. The things to click are
// placed for a view from the front.
export const CAMERA_MAX_AZIMUTH = 55;

export const NARROW_WIDTH = 720; // pixels; below this the props move in and shrink
export const SLEEPING_TAB_FPS = 10; // a slower frame rate than this is a hidden tab, not a slow machine
export const CLICK_SLOP = 6; // pixels the pointer may move and still count as a click

/* ============================================================
   🌀 PARTICLE SPIRAL (EDIT THESE)
   The burst of rainbow particles the page has always had.
   ============================================================ */

export const SPIRAL_PARTICLES = 50000;
export const SPIRAL_PARTICLES_LOW = 25000; // on a narrow screen or a slow machine
export const SPIRAL_RADIUS = 12; // how far a particle flies before it starts again
export const SPIRAL_DEPTH = 1.75; // the burst is stretched this much toward the camera
export const SPIRAL_CYCLE = 10; // seconds a particle takes from the core to the edge
export const SPIRAL_TWIST = 40; // radians the corkscrew turns over one flight
export const SPIRAL_PULSE = 0.4; // width of the corkscrew
export const SPIRAL_SPIN = 1; // radians per second the whole burst turns
export const SPIRAL_PARTICLE_SIZE = 0.04; // world units across
export const SPIRAL_MAX_PIXELS = 48; // the largest a particle is drawn, close to the camera
export const SPIRAL_SATURATION = 0.7; // of the rainbow, 0 to 1
export const SPIRAL_LIGHTNESS = 0.7;

/* ============================================================
   💊 THE TRIP (EDIT THESE)
   ============================================================ */

// Left alone, the page comes up by itself to this level and stays there.
// The peak takes a tab. 0 keeps the page sober until one is taken.
export const AUTO_CLIMB_CEILING = 0.5;
export const AUTO_CLIMB_DELAY = 5; // seconds before it starts
export const AUTO_CLIMB_RATE = 0.012; // level per second (0.012 reaches 0.5 in about 40 s)
export const SOBER_HOLD = 30; // seconds it stays down after the water before climbing again

export const TAB_STRENGTH = 0.25; // level one tab adds
export const COME_UP_TIME = 4; // seconds the level takes to follow a rise
export const COME_DOWN_TIME = 7; // seconds it takes to follow a fall

// The rush: a swell of light and speed just after a tab.
export const RUSH_TIME = 3.5; // seconds
export const RUSH_BLOOM = 0.5; // bloom it adds at its height
export const RUSH_ZOOM = 0.012; // tunnel pull it adds at its height

// The afterglow: what lingers after the water.
export const AFTERGLOW_TIME = 25; // seconds
export const AFTERGLOW_FROM = 0.3; // only after coming down from at least this level
export const AFTERGLOW_BLOOM = 0.7;
export const AFTERGLOW_FADE = 0.35; // how much of the colour drains to pastel
export const AFTERGLOW_TRAILS = 0.92; // trails are at least this long while it lasts

/* ============================================================
   🎚️ WHERE EACH EFFECT SWITCHES ON (EDIT THESE)
   [starts, full]: the trip level at which an effect begins to
   show and the level at which it is all the way on. To try one
   effect by itself, set its range to [0, 0.01] and the others
   to [2, 3].
   ============================================================ */

export const SATURATION_RANGE = [0.05, 0.45];
export const BREATHING_RANGE = [0.1, 0.6];
export const TRAILS_RANGE = [0.1, 0.7];
export const RAINBOW_TRAILS_RANGE = [0.15, 0.6];
export const FRINGE_RANGE = [0.2, 0.9];
export const COLOUR_CYCLE_RANGE = [0.25, 1];
export const BLOOM_RANGE = [0.1, 0.8];
export const GEOMETRY_RANGE = [0.38, 1];
export const KALEIDOSCOPE_RANGE = [0.42, 0.85];
export const TUNNEL_RANGE = [0.45, 1];

/* ============================================================
   👻 TRAILS AND TUNNEL (EDIT THESE)
   Each frame is laid over the one before. Left where it was,
   the old frame is a trail; enlarged and turned a little each
   time, it becomes a tunnel.
   ============================================================ */

export const TRAIL_DECAY_SOBER = 0.8; // share of a trail left after 1/60 s (what the page had)
export const TRAIL_DECAY_PEAK = 0.9;
export const TRAIL_HUE_SHIFT = 0.07; // radians a trail's colour turns every 1/60 s, at full
export const TUNNEL_ZOOM = 0.022; // how much the old frame grows every 1/60 s, at full
export const TUNNEL_TURN = 0.012; // radians it turns every 1/60 s, at full
// How far the pointer pulls the middle of the tunnel and the kaleidoscope,
// as a share of the screen.
export const CENTRE_STEER = 0.1;
export const CENTRE_EASE = 1.6; // how quickly the middle follows, per second

/* ============================================================
   🫁 BREATHING (EDIT THESE)
   ============================================================ */

export const BREATH_SPEED = 0.8; // radians per second: one breath is about 8 s
export const BREATH_SWELL = 0.035; // how far the picture swells, as a share of the screen
export const BREATH_DRIFT = 0.007; // how far it wavers
export const BREATH_DRIFT_SPEED = 0.6;

/* ============================================================
   🔮 KALEIDOSCOPE (EDIT THESE)
   ============================================================ */

// Mirror counts the third eye deals out. It never gives the same one twice
// running.
export const KALEIDOSCOPE_FOLDS = [3, 4, 5, 6, 8, 10, 12];
export const KALEIDOSCOPE_START_FOLDS = 6;
export const KALEIDOSCOPE_TURN_SPEED = 0.12; // radians per second the mirrors turn
export const KALEIDOSCOPE_FOLD_EASE = 2.5; // how quickly a new count takes over, per second

/* ============================================================
   🌈 COLOUR (EDIT THESE)
   Keep the speeds low: colour that changes fast is a strobe,
   and strobes are a risk for people with photosensitive
   epilepsy. Nothing on this page should change brightness
   more than about twice a second.
   ============================================================ */

export const COLOUR_CYCLE_SPEED = 0.45; // radians of hue per second, at full
export const SATURATION_BOOST = 0.35; // added at full, on a scale of -1 to 1
export const FRINGE_OFFSET = 0.004; // how far red and blue part, as a share of the screen
export const BLOOM_INTENSITY = 0.7; // at full
export const BLOOM_THRESHOLD = 0.35;
export const BLOOM_SMOOTHING = 0.4;
export const VIGNETTE_DARKNESS = 0.55;

/* ============================================================
   🕸️ GEOMETRY (EDIT THESE)
   The patterns behind the spiral: tunnel, spiral, lattice and
   cobweb, the four shapes people report seeing. Each tab on
   the blotter sheet shows one of them.
   ============================================================ */

export const FLAVOURS = ["tunnel", "spiral", "lattice", "cobweb"];
export const GEOMETRY_BRIGHTNESS = 0.2; // at full; the spiral should still lead
export const GEOMETRY_SPEED = 0.5; // how fast the patterns move
export const GEOMETRY_ARMS = 6; // spokes and arms round the middle
export const GEOMETRY_RINGS = 5; // rings per doubling of distance from the middle
export const GEOMETRY_LATTICE_SCALE = 14; // cells across the screen's height
export const FLAVOUR_EASE = 1.2; // how quickly one pattern gives way to the next, per second

/* ============================================================
   💧 RIPPLES (EDIT THESE)
   A click on empty space.
   ============================================================ */

export const RIPPLE_LIFE = 3.2; // seconds
export const RIPPLE_SPEED = [0.28, 0.6]; // slowest and fastest, in screen heights per second
export const RIPPLE_WIDTH = [0.05, 0.11]; // thinnest and widest ring
export const RIPPLE_BEND = 0.03; // how far a ring pushes the picture
export const RIPPLE_GLOW = 0.3; // how much colour it adds; keep under 0.4 (see COLOUR)
export const RIPPLE_MIN_HUE_STEP = 0.2; // a ring's colour differs from the last by at least this, of a full turn

/* ============================================================
   🧾 BLOTTER SHEET (EDIT THESE)
   ============================================================ */

export const PROP_SPREAD = 10; // how far left and right of the middle the sheet and the glass sit
export const PROP_MARGIN = 3.2; // least distance kept from the edge of a narrow screen
export const PROP_HEIGHT = -5.6;
export const PROP_FORWARD = 2; // toward the camera
export const PROP_NARROW_SCALE = 0.72;

export const BLOTTER_ROWS = 4;
export const BLOTTER_SIZE = 4.2; // the whole sheet, across
export const BLOTTER_GAP = 0.06; // the perforation between tabs, as a share of a tab
export const BLOTTER_TILT = [-0.25, 0.35, 0.06]; // radians
export const BLOTTER_SWAY = 0.08; // radians it rocks
export const BLOTTER_PAPER_COLOR = "#F6EFD9";
export const BLOTTER_HOVER_LIFT = 0.25; // how far a tab rises under the pointer
export const TAB_FLIGHT_TIME = 1.1; // seconds a torn-off tab takes to reach the camera
export const BLOTTER_HINT = "take a tab";
export const BLOTTER_EMPTY_HINT = "all gone";

/* ============================================================
   🥛 GLASS OF WATER (EDIT THESE)
   ============================================================ */

export const GLASS_HEIGHT = 2.8;
export const GLASS_RADIUS = 0.95;
export const GLASS_COLOR = "#CFEFFF";
export const WATER_COLOR = "#5CC8FF";
export const WATER_LEVEL = 0.78; // how full, 0 to 1
export const GLASS_DRINK_TIME = 2.4; // seconds to drain and tip back
export const GLASS_REFILL_TIME = 6; // seconds to fill again
export const GLASS_TIP = 0.5; // radians it tips when drunk from
export const GLASS_BOB = 0.18;
export const GLASS_HINT = "drink the water";

/* ============================================================
   👁️ THIRD EYE (EDIT THESE)
   ============================================================ */

export const EYE_POSITION = [0, 6.6, 0];
export const EYE_WIDTH = 6;
export const EYE_OPEN_RANGE = [0.08, 0.6]; // trip levels between which it opens
export const EYE_SHUT = 0.07; // how far open it is when sober, 0 to 1
export const EYE_PUPIL = [0.16, 0.36]; // pupil size sober and at the peak, of the eye's height
export const EYE_BRIGHTNESS = 1.15;
export const EYE_BOB = 0.2;
export const EYE_HINT = "turn the kaleidoscope";

/* ============================================================
   🧘 ASTRAL PROJECTION (EDIT THESE)
   A click on the core: a figure of light leaves it on a silver
   cord and the camera goes with it.
   ============================================================ */

export const CORE_RADIUS = 1.5; // the part of the core that takes the click
export const CORE_GLOW_SIZE = 2.4;
export const CORE_COLOR = "#FFF6E0";
export const CORE_HINT = "leave your body";
export const CORE_RETURN_HINT = "return";

export const ASTRAL_OUT_TIME = 12; // seconds out, before the cord pulls back
export const ASTRAL_RETURN_TIME = 2.6; // seconds to fall back in
export const ASTRAL_LEVEL = 0.85; // the trip is at least this deep while out
export const ASTRAL_SIDE = 9; // how far to one side the way out swings
export const ASTRAL_HEIGHT = 19; // how high above the spiral it goes
export const ASTRAL_ROLL = 0.6; // radians the view rolls over
export const ASTRAL_DIVE = 2.5; // how close to the core the flight through the tunnel ends
export const ASTRAL_TUNNEL_PULL = 0.03; // tunnel pull added during the dive

export const GHOST_POINTS = 6000;
export const GHOST_HEIGHT = 3.4; // the seated figure, head to crossed legs
export const GHOST_POINT_SIZE = 0.055;
export const GHOST_SHADE = 0.75; // how dark the patch behind the figure is, 0 to 1
export const GHOST_COLOR = "#BFE4FF";
export const GHOST_HEART_COLOR = "#FFFFFF";
export const GHOST_LEAD = 8; // how far ahead of the camera the figure flies
export const GHOST_ASIDE = 3.4; // how far to one side of the view, clear of the core

export const CORD_BEADS = 90;
export const CORD_BEAD_SIZE = 0.16;
export const CORD_COLOR = "#E8F0FF";
export const CORD_SLACK = 1.6; // how far the cord sags and snakes

/* ============================================================
   🏷️ HINTS (EDIT THESE)
   The words shown over a thing while the pointer is on it.
   ============================================================ */

export const HINT_SIZE = 0.5;
export const HINT_COLOR = "#FFE9FB";
