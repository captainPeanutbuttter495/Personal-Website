// src/planets/smart-textile/tuning.js
// Every number of the sakura garden. The water lies at height 0 and the
// island sits in the middle of it. The camera looks from +z toward -z.

/* ============================================================
   🎥 CAMERA (EDIT THESE)
   ============================================================ */

export const CAMERA_FOV = 50;
export const CAMERA_POSITION = [0, 5, 42];
export const CAMERA_TARGET = [0, 8.5, 0]; // the point the camera orbits
export const CAMERA_MIN_DISTANCE = 22;
export const CAMERA_MAX_DISTANCE = 70;
// How far the camera may swing over the top and down toward the water, in
// degrees from straight above. Keep the second under 97, or at full distance
// the camera goes under the water.
export const CAMERA_MIN_POLAR = 60;
export const CAMERA_MAX_POLAR = 96;
// How far it may swing to either side, in degrees. The moon and the far
// mountain are placed for a view from the front.
export const CAMERA_MAX_AZIMUTH = 65;

/* ============================================================
   🌕 MOON (EDIT THESE)
   ============================================================ */

// Where it hangs. Azimuth 0 is straight behind the tree as the page opens;
// positive swings it to the right.
export const MOON_AZIMUTH = 12; // degrees
export const MOON_ELEVATION = 14; // degrees above the horizon
export const MOON_SIZE = 5.5; // degrees from its centre to its edge
export const MOON_COLOR = "#FFF3DC";
export const MOON_BRIGHTNESS = 2.0; // above 1 it glows (bloom)
export const MOON_HALO_SIZE = 4.5; // the soft ring round it, in moon radii
export const MOON_HALO_STRENGTH = 0.32;
export const MOON_HALO_COLOR = "#9FB4FF";

/* ============================================================
   🌌 SKY AND MOUNTAINS (EDIT THESE)
   ============================================================ */

export const SKY_TOP_COLOR = "#02030A";
export const SKY_MID_COLOR = "#0A0F2E";
export const SKY_HORIZON_COLOR = "#2C2148";
export const SKY_MOON_GLOW = 0.3; // how much the sky lightens round the moon

export const STAR_COUNT = 1400;
export const STAR_SIZE = 2.4; // pixels, for the largest
export const STAR_BRIGHTNESS = 0.9;

// The ridges on the horizon, nearest first. Height is the tallest a ridge
// gets; the farther ones are paler, as if seen through haze.
export const MOUNTAIN_RIDGES = [
  { distance: 300, height: 26, color: "#06060F", seed: 11 },
  { distance: 400, height: 40, color: "#0E0D1F", seed: 23 },
  { distance: 500, height: 52, color: "#181531", seed: 37 },
];

// The one great peak, on the farthest ridge.
export const PEAK_AZIMUTH = -27; // degrees; negative is left of the tree
export const PEAK_HEIGHT = 96;
export const PEAK_WIDTH = 17; // degrees from its summit to its foot
export const PEAK_SNOW_LINE = 0.6; // share of its height where the snow starts
export const PEAK_SNOW_COLOR = "#565C8C";

/* ============================================================
   💧 POND (EDIT THESE)
   ============================================================ */

export const WATER_COLOR = "#040714"; // what shows where the water does not mirror
// How much of a mirror the water is looked at straight down, 0 to 1. Looked
// at along its surface it is always a full mirror.
export const WATER_MIRROR = 0.38;
export const WATER_RIPPLE = 0.014; // how much the ripples bend the reflection; 0 = glass
export const WATER_RIPPLE_SIZE = 26; // world units one ripple pattern covers
export const WATER_RIPPLE_SPEED = 0.35;
export const REFLECTION_SIZE = 1024; // pixels
export const REFLECTION_SIZE_LOW = 512; // small screens, or when the frame rate sags

/* ============================================================
   🏝️ ISLAND (EDIT THESE)
   ============================================================ */

export const ISLAND_RADIUS = 12;
export const ISLAND_HEIGHT = 1.7; // at its middle
export const ISLAND_MOSS_COLOR = "#22382A";
export const ISLAND_SHORE_COLOR = "#17171D"; // wet stone at the waterline
export const ROCK_COLOR = "#3A3D48";
export const ROCK_COUNT = 9;

/* ============================================================
   🌸 TREE (EDIT THESE)
   Grown from TREE_SEED: change it for a different tree.
   ============================================================ */

export const TREE_SEED = 7;
export const TREE_POSITION = [-3, 0]; // x and z on the island
export const TREE_LEAN = [0.2, 0.06]; // how far the trunk leans, x and z
export const TREE_TRUNK_LENGTH = 5;
export const TREE_TRUNK_RADIUS = 0.85;
export const TREE_LEVELS = 5; // times the branches fork; each one doubles the twigs
export const TREE_SPREAD = 38; // degrees a branch turns away from its parent
export const TREE_SHRINK = 0.78; // a branch's length against its parent's
export const TREE_TAPER = 0.7; // how much thinner a branch is at its far end
export const TREE_BEND = 0.22; // how crooked the branches are
// How much the outer branches reach sideways rather than up: 0 = a tall
// tree, 1 = a wide flat crown.
export const TREE_FLATTEN = 0.55;
export const BARK_COLOR = "#2C1E1C";

export const BLOSSOM_COUNT = 8000; // petals in the crown
export const BLOSSOM_COUNT_LOW = 4500;
export const BLOSSOM_SIZE = 0.66;
export const BLOSSOM_CLUSTER_RADIUS = 1.7; // how far petals sit from their twig
export const BLOSSOM_COLORS = ["#FFB7C5", "#FFD3DE", "#FF9FB8", "#FFF0F4"];
export const BLOSSOM_BRIGHTNESS = 0.85;
export const BLOSSOM_FLUTTER = 0.25; // how much each petal rocks, in radians

/* ============================================================
   💓 HEARTBEAT (EDIT THESE)
   The crown's glow beats like a heart, and the beat travels
   from the trunk out to the tips of the branches.
   ============================================================ */

export const HEARTBEAT_BPM = 60;
export const HEARTBEAT_STRENGTH = 0.45; // how much brighter at the top of a beat; 0 = off
export const HEARTBEAT_TRAVEL = 0.35; // share of a beat it takes to reach the tips

/* ============================================================
   🍃 FALLING PETALS (EDIT THESE)
   ============================================================ */

export const PETAL_COUNT = 900;
export const PETAL_COUNT_LOW = 450;
export const PETAL_SIZE = 0.42;
export const PETAL_FALL_SPEED = 1.1; // world units per second
export const PETAL_SWAY = 0.9; // how far a petal swings from side to side
export const PETAL_TUMBLE = 1.6; // radians per second
export const PETAL_BRIGHTNESS = 0.8;
export const PETAL_COLORS = ["#FFC4D2", "#FFE1E9", "#FFAEC2"];
// The box they fall through: its middle on the water, and how wide, tall and
// deep it is.
export const PETAL_CENTER = [0, 5];
export const PETAL_AREA = [60, 24, 46];
// The steady breeze, world units per second along x and z.
export const BREEZE = [0.35, 0.1];

// Petals lying on the water.
export const FLOATING_COUNT = 420;
export const FLOATING_SIZE = 0.4;
export const FLOATING_AREA = 70; // the square they drift over, edge to edge
export const FLOATING_DRIFT = [0.07, 0.03]; // world units per second

/* ============================================================
   💨 WIND GUST (EDIT THESE)
   Clicking the tree sends a gust through it, which also pushes
   the paper lanterns across the pond. Every gust blows a
   different way from the one before.
   ============================================================ */

// The least a gust's direction differs from the last one's, in degrees (up
// to 180). The new direction is picked at random outside that.
export const GUST_MIN_TURN = 70;
export const GUST_SPEED = 9; // world units per second at its strongest
export const GUST_RISE = 0.35; // seconds to reach full strength
export const GUST_LENGTH = 4.5; // seconds until it has died away
export const GUST_COOLDOWN = 2.5; // seconds before the tree can be shaken again
export const GUST_SHAKE = 0.9; // how much harder the blossoms rock, in radians
export const GUST_PETALS = 320; // petals thrown off the tree by one gust
export const GUST_PETAL_LIFE = 7; // seconds one of them flies

/* ============================================================
   ⛩️ TORII GATE (EDIT THESE)
   ============================================================ */

export const TORII_POSITION = [14, 9]; // x and z, standing in the water
export const TORII_TURN = -20; // degrees; 0 faces straight down the pond
export const TORII_SCALE = 1; // 1 = about 10 units tall
export const TORII_COLOR = "#D0391F";
export const TORII_GLOW = 0.35; // how much it lights itself, so it reads at night
export const TORII_ROOF_COLOR = "#15131A";

/* ============================================================
   🏮 LANTERNS (EDIT THESE)
   ============================================================ */

// Where the stone lanterns stand on the island, x and z.
export const STONE_LANTERN_SPOTS = [
  [5.5, 6.5],
  [-9, 4.5],
  [8.5, -3.5],
];
export const STONE_LANTERN_SCALE = 1; // 1 = about 3.3 units tall
export const STONE_COLOR = "#585D68";
export const LANTERN_COLOR = "#FFB25C";
export const LANTERN_GLOW = 3; // brightness of a lit window (bloom)
export const LANTERN_LIGHT = 16; // how much light a lit lantern throws round it
export const LANTERN_LIGHT_REACH = 18; // world units

// The paper lanterns set afloat on the pond.
export const PAPER_LANTERN_SPOT = [1.5, 12.6]; // where one waits, x and z
export const PAPER_LANTERN_LIMIT = 12; // afloat at once; the oldest goes first
// Each lantern set afloat heads off a different way from the one before,
// somewhere inside a fan this many degrees wide, pointing out from the shore.
export const PAPER_LANTERN_FAN = 170;
export const PAPER_LANTERN_PUSH = 8; // how far the first push carries one, give or take
export const PAPER_LANTERN_PUSH_TIME = 5; // seconds that push takes to die away
export const PAPER_LANTERN_DRIFT = 0.06; // world units per second afterwards
export const PAPER_LANTERN_LIFE = 150; // seconds afloat before it fades
export const PAPER_LANTERN_COLOR = "#FFC56E";
export const PAPER_LANTERN_GLOW = 1.9;
export const PAPER_LANTERN_BOB = 0.06;
// A gust of wind pushes the lanterns afloat along with the petals. This is
// how far, as a share of how far it carries a petal (about 15 units); 0 = the
// wind leaves them be.
export const PAPER_LANTERN_GUST = 0.35;
export const PAPER_LANTERN_LEAN = 0.16; // radians a lantern tips over in a gust

/* ============================================================
   🐟 KOI (EDIT THESE)
   They wander round the island, shy away from the pointer and
   come to the spot where the water is clicked.
   ============================================================ */

export const KOI_COUNT = 7;
export const KOI_LENGTH = 2.7;
export const KOI_SPEED = 1.3; // world units per second, wandering
export const KOI_FLEE_SPEED = 5;
export const KOI_TURN_SPEED = 1.7; // radians per second
// They keep between these distances from the middle of the island. The
// first has to be more than ISLAND_RADIUS.
export const KOI_NEAR = 15;
export const KOI_FAR = 30;
export const KOI_SHY_RADIUS = 6; // how close the pointer gets before they dart off
export const KOI_FEED_TIME = 8; // seconds they stay at a clicked spot
export const KOI_FEED_REACH = 34; // clicks farther out than this are ignored
export const KOI_GLOW = 1.15;
// Each koi is one of these: its body colour and the colour of its patches.
export const KOI_PATTERNS = [
  ["#FFF6EC", "#FF5A1F"], // white and orange
  ["#FFF6EC", "#E0261C"], // white and red
  ["#FFB52E", "#FFE9A8"], // gold
  ["#FF6A2A", "#1B1B22"], // orange and black
];

export const RIPPLE_SIZE = 4.5; // how wide the ring from a click grows
export const RIPPLE_TIME = 1.8; // seconds
export const RIPPLE_COLOR = "#BFD0FF";

/* ============================================================
   💡 LIGHT AND GLOW (EDIT THESE)
   ============================================================ */

export const BLOOM_INTENSITY = 0.8;
export const BLOOM_THRESHOLD = 0.8; // only things about as bright as white glow
export const BLOOM_SMOOTHING = 0.25;
export const VIGNETTE_DARKNESS = 0.55; // how dark the corners of the picture get

export const AMBIENT_COLOR = "#7080C0";
export const AMBIENT_INTENSITY = 0.6;
export const MOONLIGHT_COLOR = "#C5D3FF";
export const MOONLIGHT_INTENSITY = 1.5;
// A dim light from the front, so the near side of things is not black.
export const FILL_LIGHT_COLOR = "#8A76B0";
export const FILL_LIGHT_INTENSITY = 0.45;
export const FILL_LIGHT_POSITION = [-20, 18, 40];

export const HINT_COLOR = "#FFE3A6"; // the words shown over a thing under the pointer
export const HINT_SIZE = 0.62;

/* ============================================================
   🐢 SMALL SCREENS AND SLOW MACHINES (EDIT THESE)
   ============================================================ */

export const NARROW_WIDTH = 700; // pixels; below this the low counts are used
// When the frame rate sags the page draws fewer pixels and fewer petals. A
// frame rate under this is taken for a tab the browser has put to sleep, not
// for a slow machine, and changes nothing.
export const SLEEPING_TAB_FPS = 8;

// A click that moved more than this many pixels was a drag of the camera.
export const CLICK_SLOP = 5;
