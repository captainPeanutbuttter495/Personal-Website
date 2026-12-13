// src/planets/pokeshop/tuning.js
// Every number of the meadow. The ground is a grid of square tiles, 16 pixels
// to a tile, and everything on it is drawn to the same pixel size. The camera
// looks from +z toward -z, so "left" is -x and "the back" is -z.
//
// Places are given as [x, z] on the ground. Places in the sky are given as
// [azimuth, elevation] in degrees: azimuth 0 is straight ahead as the page
// opens and positive is to the right.

/* ============================================================
   🎥 CAMERA (EDIT THESE)
   ============================================================ */

// The view is nearly level, so that as much sky shows as ground: the birds
// and the sky ribbon need it.
export const CAMERA_FOV = 55;
export const CAMERA_POSITION = [0, 13, 46];
export const CAMERA_TARGET = [0, 8.5, -4]; // the point the camera orbits
export const CAMERA_MIN_DISTANCE = 26;
export const CAMERA_MAX_DISTANCE = 60;
// How far the camera may swing over the top and down toward the ground, in
// degrees from straight above.
export const CAMERA_MIN_POLAR = 60;
export const CAMERA_MAX_POLAR = 88;
// How far it may swing to either side, in degrees. Past about 40 it ends up
// among the trees that wall the meadow in.
export const CAMERA_MAX_AZIMUTH = 38;

export const CLICK_SLOP = 5; // pixels the pointer may move and still count as a click

/* ============================================================
   🟩 PIXELS (EDIT THESE)
   ============================================================ */

export const TILE = 2; // world units across one ground tile
export const PIXEL = TILE / 16; // world units across one pixel of the ground and the small sprites
export const FRAME_RATE = 6; // sprite frames a second: low on purpose, for the 16-bit feel

// Everything is painted in daylight colours and then seen through this, the
// colour of the evening. Lit pixels (eyes, windows, lanterns) are not.
export const NIGHT_TINT = "#8C9BE0";
export const NIGHT_BRIGHTNESS = 0.82;
export const SPRITE_GLOW = 2.2; // how bright a lit pixel is; above 1 it blooms

/* ============================================================
   ⛰️ LAND (EDIT THESE)
   ============================================================ */

export const GRID = 56; // tiles along each side of the land
export const HILL_HEIGHT = 2; // the tallest a meadow hill gets, in steps of one unit

// The ridge along the back: it climbs in steps to a ledge the three beasts
// walk, with a wall of rock behind.
export const RIDGE_FOOT = -26; // z where it starts to climb
export const RIDGE_STEP = 3; // units it climbs per tile
export const RIDGE_HEIGHT = 9; // height of the ledge
export const RIDGE_BACK = -42; // z where the wall behind the ledge starts
export const RIDGE_WALL_STEP = 4;

// The dirt paths, each a line through these points.
export const PATHS = [
  [
    [2, 56],
    [0, 30],
    [-6, 14],
    [-4, 2],
    [-13, -4],
    [-17, -6],
  ],
  [
    [-4, 2],
    [5, -5],
    [10, -11],
  ],
];
export const PATH_WIDTH = 1.7; // from its middle to its edge

export const POND_SPOT = [20, 10];
export const POND_RADIUS = 6;
export const POND_SHORE = 2.2; // width of the sand round it

// How far out a berry may be thrown and a creature may run.
export const MEADOW_REACH = { x: 42, front: 44, back: -23 };

/* ============================================================
   🌿 TALL GRASS (EDIT THESE)
   ============================================================ */

// The patches of tall grass: middle, and how far each reaches along x and z.
export const GRASS_PATCHES = [
  { x: -15, z: 17, rx: 7, rz: 5 },
  { x: 9, z: 21, rx: 6, rz: 5 },
  { x: -27, z: 2, rx: 5, rz: 6 },
  { x: 7, z: 4, rx: 5, rz: 4 },
  { x: 29, z: -8, rx: 6, rz: 5 },
  { x: -3, z: -17, rx: 6, rz: 4 },
  { x: 31, z: 24, rx: 5, rz: 5 },
];
export const TUFTS_PER_TILE = 5;
export const TUFTS_PER_TILE_LOW = 3;
export const GRASS_SWAY = 0.1; // how far the tips lean in the breeze, in world units
export const RUSTLE_REACH = 2.6; // how far round a rustle the grass shakes
export const FLOWER_COUNT = 260; // small flowers scattered over the short grass

/* ============================================================
   🐾 CREATURES IN THE GRASS (EDIT THESE)
   Who they are is in roster.js; how they are drawn is in sprites/.
   ============================================================ */

export const LURK_TIME = [4, 11]; // seconds hidden between two peeks, least and most
export const PEEK_TIME = [1.6, 3.4]; // seconds one keeps bobbing up for a look
export const PEEK_HOP = 1.2; // how high it bobs up over the grass to look, in world units
export const LURK_SPEED = 0.9; // world units per second, creeping about unseen
export const LURK_RUSTLE = 0.22; // how hard the grass shakes over one that is creeping
export const DART_SPEED = 11;
export const DART_RUSTLE = 0.55;
export const WALK_SPEED = 6; // coming to a berry and going home
export const HOP_LENGTH = 1.6; // world units covered by one hop
export const POP_HEIGHT = 1.7; // how high one jumps out of the grass
export const POP_TIME = 0.42; // seconds that jump takes
export const LOOK_TIME = 0.9; // seconds it stares at you before it bolts
// The least a creature's dash differs in direction from the last one's, in
// degrees (up to 180).
export const DART_MIN_TURN = 70;
export const NAME_TIME = 2.2; // seconds a creature's name is shown when it pops up

/* ============================================================
   🍓 BERRIES (EDIT THESE)
   ============================================================ */

export const BERRY_LIMIT = 4; // on the ground at once; the oldest goes first
export const BERRY_FLIGHT = 0.75; // seconds in the air
export const BERRY_ARC = 7; // how high the throw goes
export const BERRY_THROW_DISTANCE = 13; // how far off it is thrown from
// The least a throw's direction differs from the last one's, in degrees.
export const BERRY_MIN_TURN = 60;
export const BERRY_EATERS = [2, 3]; // creatures that come to one, least and most
export const BERRY_EAT_TIME = 5; // seconds to finish one
export const BERRY_LIFE = 30; // seconds one lies uneaten before it is gone
export const BERRY_SIZE = 1.1; // world units across

/* ============================================================
   🔔 SHRINE BELL (EDIT THESE)
   ============================================================ */

export const BELL_SPOT = [13, -15];
export const BELL_COLOR = "#E9B949";
export const BELL_WOOD_COLOR = "#B4492F";
export const BELL_SWING = 0.7; // radians, at the first swing
export const BELL_SWING_TIME = 3.5; // seconds until it hangs still again
export const BELL_COOLDOWN = 1.2; // seconds before it can be rung again
export const RING_SPEED = 26; // how fast the ring of light crosses the meadow
export const RING_TIME = 3.2; // seconds until it has faded
export const RING_WIDTH = 2.4; // world units
export const RING_COLOR = "#FFE08A";
export const RING_BEND = 1.1; // how far the ring pushes the grass over

/* ============================================================
   🏪 CARD SHOP (EDIT THESE)
   ============================================================ */

export const SHOP_SPOT = [-20, -12];
export const SHOP_TURN = 24; // degrees; 0 faces straight down the meadow
export const SHOP_SIZE = [9, 5, 7]; // wide, tall, deep
export const SHOP_YARD = 7; // the flat ground round it
export const SHOP_WALL_COLOR = "#C9A27A";
export const SHOP_ROOF_COLOR = "#C0463A";
export const SHOP_WINDOW_COLOR = "#FFD27A";
export const SHOP_LIGHT_REACH = 9; // how far the light from its windows falls on the ground
export const SHOP_LIGHT_COLOR = "#FFB45C";
export const SHOP_LIGHT_STRENGTH = 0.9;

/* ============================================================
   🌳 TREES (EDIT THESE)
   ============================================================ */

export const TREE_PIXEL = 0.25; // world units per pixel of a tree: 0.25 = 7.5 units tall
export const TREE_WALL_START = 47; // distance from the middle where the walls of trees begin
export const TREE_WALL_ROWS = 3;
export const TREE_SEED = 29; // change it for different trees
// Trees standing by themselves in the meadow. The small birds roost in them.
export const LONE_TREES = [
  [-31, 27],
  [34, 33],
  [-36, -5],
  [38, 5],
  [3, -22],
  [-9, 32],
  [25, -19],
  [-25, 36],
  [15, 36],
  [41, -20],
  [-41, 19],
];

/* ============================================================
   🦌 BEASTS ON THE RIDGE (EDIT THESE)
   ============================================================ */

export const BEAST_PIXEL = 0.25; // world units per pixel: they are far off, so they are drawn large
export const BEAST_SPEED = 1.6; // world units per second
export const BEAST_RANGE = 34; // how far along the ledge they walk, either side of the middle
export const BEAST_REST = [2, 6]; // seconds one stands still at the end of a walk
export const BEAST_CALL_TIME = 3.4; // seconds one answers the bell
export const BEAST_GLOW = 2.4;

/* ============================================================
   🐦 SMALL BIRDS (EDIT THESE)
   ============================================================ */

export const BIRD_SIZE = 1.3; // world units across
export const BIRD_SPEED = 9; // world units per second, at most
export const BIRD_FLAP_RATE = 9; // wing beats a second
export const BIRD_FLY_TIME = [14, 26]; // seconds a flock stays in the air
export const BIRD_ROOST_TIME = [8, 15]; // seconds it stays in a tree
export const BIRD_SCARE_RADIUS = 17; // a rustle this near a roosting flock puts it up
export const BIRD_SCATTER = 12; // how hard a fright throws them apart
// The least a flock's new heading differs from its old one after a fright,
// in degrees.
export const BIRD_MIN_TURN = 70;

/* ============================================================
   🦅 GREAT BIRDS (EDIT THESE)
   ============================================================ */

export const GREAT_BIRD_PIXEL = 0.22;
export const GREAT_BIRD_TRAIL = 9; // dots in the trail behind each
export const GREAT_BIRD_TRAIL_GAP = 0.05; // radians of its circle between two dots
export const GREAT_BIRD_TRAIL_BRIGHTNESS = 0.9;
export const GREAT_BIRD_HURRY = 1.6; // how much faster they fly just after the bell

/* ============================================================
   🎏 THE SKY RIBBON (EDIT THESE)
   The long creature that crosses the sky, and comes down when
   the bell is rung.
   ============================================================ */

export const RIBBON_SEGMENTS = 20;
export const RIBBON_PIXEL = 0.2; // world units per pixel: 0.2 = segments 3.2 units long
export const RIBBON_SPACING = 2.7; // world units between two segments
export const RIBBON_CRUISE_SPEED = 13; // world units per second, crossing the sky
export const RIBBON_VISIT_SPEED = 19; // coming down to the meadow
export const RIBBON_GAP = [28, 55]; // seconds between two crossings
export const RIBBON_FIRST = 9; // seconds after the page opens before the first one
export const RIBBON_CRUISE_HEIGHT = [44, 62];
export const RIBBON_LOOP_HEIGHT = [13, 18]; // over the meadow
export const RIBBON_LOOP_RADIUS = [13, 20];
export const RIBBON_WAVE = 0.55; // how far its body ripples up and down
export const RIBBON_GLOW = 2.4;

/* ============================================================
   ✨ FIREFLIES (EDIT THESE)
   ============================================================ */

export const FIREFLY_COUNT = 150;
export const FIREFLY_COUNT_LOW = 80;
export const FIREFLY_SIZE = 3; // pixels
export const FIREFLY_COLOR = "#D8FF7A";
export const FIREFLY_BRIGHTNESS = 2.6;
export const FIREFLY_DRIFT = 1.6; // how far one wanders from its spot
export const FIREFLY_SHY = 5; // how far they part round a berry or the ring

/* ============================================================
   🌙 SKY (EDIT THESE)
   It is always dusk going into night here.
   ============================================================ */

// The sky's colour in bands, from the horizon up: [degrees, colour].
export const SKY_BANDS = [
  [0, "#4A3566"],
  [7, "#33295C"],
  [16, "#1F2150"],
  [30, "#131640"],
  [50, "#0A0C2A"],
  [90, "#05061A"],
];
export const MOON_AZIMUTH = -17;
export const MOON_ELEVATION = 15;
export const MOON_SIZE = 3.6; // degrees from its centre to its edge
export const MOON_COLOR = "#FFF4D8";
export const MOON_BRIGHTNESS = 1.7; // above 1 it blooms
export const SKY_MOON_GLOW = 0.16; // how much the sky lightens close round the moon; 0 = not at all
export const SKY_MOON_GLOW_COLOR = "#7C8AD8";
export const STAR_COUNT = 700;
export const STAR_SIZE = 3; // pixels, for the largest
export const STAR_BRIGHTNESS = 1.0;
// The far hills, nearest first.
export const FAR_HILLS = [
  { distance: 260, height: 34, color: "#0B0B22", seed: 5 },
  { distance: 380, height: 58, color: "#15133A", seed: 17 },
];

/* ============================================================
   💧 POND (EDIT THESE)
   ============================================================ */

export const WATER_COLORS = ["#16224F", "#1F3170", "#2C4A92"]; // dark to light
export const WATER_GLINT_COLOR = "#DCE8FF";
export const WATER_SPEED = 0.5;

/* ============================================================
   💡 GLOW (EDIT THESE)
   ============================================================ */

export const BLOOM_INTENSITY = 0.7;
export const BLOOM_THRESHOLD = 0.85; // only lit pixels glow
export const BLOOM_SMOOTHING = 0.2;
export const VIGNETTE_DARKNESS = 0.5; // how dark the corners of the picture get

export const HINT_COLOR = "#FFE9A8"; // the words shown over a thing under the pointer
export const HINT_SIZE = 0.8;

/* ============================================================
   🐢 SMALL SCREENS AND SLOW MACHINES (EDIT THESE)
   ============================================================ */

export const NARROW_WIDTH = 700; // pixels; below this the low counts are used
// When the frame rate sags the page draws fewer pixels and less grass. A
// frame rate under this is taken for a tab the browser has put to sleep, not
// for a slow machine, and changes nothing.
export const SLEEPING_TAB_FPS = 8;
