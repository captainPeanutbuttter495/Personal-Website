// src/planets/comp-467/tuning.js
// Every number worth changing on the COMP 467 page, the Matrix.

/* ============================================================
   🎥 CAMERA (EDIT THESE)
   ============================================================ */

export const CAMERA_FOV = 50;
export const CAMERA_POSITION = [0, 2, 34];
export const CAMERA_TARGET = [0, -0.5, 0]; // the point the camera orbits
export const CAMERA_MIN_DISTANCE = 16;
export const CAMERA_MAX_DISTANCE = 52;
// How far the camera may swing up and down, in degrees from straight above.
// Keep the second one low enough that the camera stays above the floor.
export const CAMERA_MIN_POLAR = 55;
export const CAMERA_MAX_POLAR = 96;
// How far it may swing to either side, in degrees. Past about 70 the quotes
// are seen edge-on and one of them hides the block.
export const CAMERA_MAX_AZIMUTH = 65;

/* ============================================================
   🟩 COLOURS (EDIT THESE)
   ============================================================ */

export const CODE_COLOR = "#00FF41"; // the green of the tails, floor and text
export const HEAD_COLOR = "#D8FFE0"; // the leading glyph of each drop
// How bright that leading glyph is. Above 1 it glows (bloom).
export const HEAD_GLOW = 2.4;

/* ============================================================
   🌧️ DIGITAL RAIN (EDIT THESE)
   Strands of falling code standing all round the block.
   ============================================================ */

export const RAIN_STRANDS = 800;
export const RAIN_STRANDS_LOW = 420; // on small screens
// The strands stand in a ring: none closer to the centre than the first
// number (which keeps the block and the quotes clear), none farther than the
// second.
export const RAIN_INNER_RADIUS = 24;
export const RAIN_OUTER_RADIUS = 95;
export const RAIN_HEIGHT = 90; // how far up from the floor a strand reaches

export const RAIN_GLYPH_SIZE = 1.0; // a middling glyph; strands vary round it
export const RAIN_SPEED = 13; // glyphs per second a middling drop falls
export const RAIN_BRIGHTNESS = 0.85;

// A strand closer to the camera than the first number is not drawn, and it
// fades in up to the second, so no giant glyph crosses the view.
export const RAIN_NEAR_FADE = [4, 14];
// Strands dim with distance between these two, down to RAIN_FAR_DIMNESS.
export const RAIN_FAR_FADE = [50, 130];
export const RAIN_FAR_DIMNESS = 0.2;

/* ============================================================
   🧮 CODE FLOOR (EDIT THESE)
   Code streaming outward along the ground from under the block.
   ============================================================ */

export const FLOOR_Y = -9;
export const FLOOR_RADIUS = 95;
export const FLOOR_GLYPH_SIZE = 1.3;
export const FLOOR_SPEED = 9; // glyphs per second
export const FLOOR_BRIGHTNESS = 0.55;
export const FLOOR_GLOW = 0.3; // the pool of light under the block
export const FLOOR_GLOW_RADIUS = 11;

/* ============================================================
   🧊 THE BLOCK (EDIT THESE)
   ============================================================ */

export const BLOCK_SIZE = 8;
export const BLOCK_TURN_SPEED = 1.75; // radians per second
export const BLOCK_NOD = 0.1; // radians it tips forward and back
export const BLOCK_NOD_SPEED = 0.2;
// The angle it holds when motion is turned off (reduced motion).
export const BLOCK_STILL_ANGLE = 0.4;

// The code portrait: the face rebuilt out of glyphs.
export const PORTRAIT_CELLS = 44; // glyphs across one face of the block
export const PORTRAIT_BRIGHTNESS = 2.2;
// Above 1 the dark parts of the photo drop away faster, for a harder face.
export const PORTRAIT_CONTRAST = 1.25;
export const PORTRAIT_SPEED = 16; // glyphs per second the drops run down the face

// The timed glitch. Every so often the block shows its code portrait.
export const GLITCH_GAP = [5, 9]; // seconds between glitches: shortest, longest
export const GLITCH_HOLD = 1.7; // seconds the portrait stays
export const GLITCH_SWITCH_TIME = 0.28; // seconds the break-up lasts each way
export const GLITCH_BANDS = 16; // strips the face breaks into
export const GLITCH_SLIDE = 0.3; // how far a strip slides, as a share of the face

/* ============================================================
   👥 CLONES (EDIT THESE)
   Clicking the block copies it: 1, then 2, 4, 8 and 16 more.
   ============================================================ */

export const CLONE_LIMIT = 31; // 1 + 2 + 4 + 8 + 16
export const CLONE_SCALE = 0.4; // size against the original
export const CLONE_FIRST_RING = 11; // distance of the first clone from the centre
export const CLONE_RING_SPACING = 4.6; // each new batch stands this much farther out
export const CLONE_HOVER = 0.6; // how far above the floor they float
export const CLONE_POP_TIME = 0.45; // seconds a clone takes to appear

// A click that moved more than this many pixels was a drag of the camera.
export const CLICK_SLOP = 5;

/* ============================================================
   💬 TERMINAL QUOTES (EDIT THESE)
   The quotes themselves are in quotes.js.
   ============================================================ */

export const TERMINAL_WIDTH = 12.5;
export const TERMINAL_HEIGHT = 9.4;
export const TERMINAL_BAR_HEIGHT = 1.0; // the title strip along the top
export const TERMINAL_PADDING = 0.8;
export const TERMINAL_COLOR = "#020A04"; // the window's backing
export const TERMINAL_BAR_COLOR = "#06280F";

export const QUOTE_FONT_SIZE = 0.78;
export const QUOTE_LINE_HEIGHT = 1.3;
export const QUOTE_GLOW = 1.25; // text brightness; above 1 it glows a little
export const QUOTE_TYPE_SPEED = 22; // letters per second
export const QUOTE_HOLD = 14; // seconds a finished quote stays before it is typed again
export const QUOTE_PAUSE = 1.2; // seconds the window sits empty in between
export const QUOTE_STAGGER = 1.5; // seconds the second quote starts after the first
export const CURSOR_BLINKS = 1.6; // per second

/* ============================================================
   💊 PILLS (EDIT THESE)
   Red shows the scene as code; blue puts it back.
   ============================================================ */

export const PILL_HEIGHT = -5.6;
export const PILL_FORWARD = 8.5; // how far in front of the block they float
export const PILL_SPREAD = 3.2; // how far to each side
export const PILL_RADIUS = 0.5;
export const PILL_LENGTH = 1.2; // the straight part between the round ends
export const PILL_BOB = 0.22;
export const PILL_SPIN_SPEED = 0.7; // radians per second
export const RED_PILL_COLOR = "#FF1F3D";
export const BLUE_PILL_COLOR = "#1F7BFF";
export const PILL_GLOW = 0.9; // how strongly a pill lights itself
export const PILL_HOVER_GLOW = 2.6; // under the pointer
export const PILL_LABEL_SIZE = 0.42;
export const RED_PILL_LABEL = "red pill: see the code";
export const BLUE_PILL_LABEL = "blue pill: back to class";

// Code vision, while the red pill is in effect.
export const CODE_VISION_RAIN_SPEED = 1.7; // times the usual
export const CODE_VISION_BRIGHTNESS = 1.6; // times the usual
export const CODE_VISION_EASE = 2.5; // how quickly the scene changes over; higher is quicker
export const CODE_VISION_QUOTE_GLOW = 1.9;
export const SWITCH_BURST = 0.45; // seconds the whole picture glitches on a switch

/* ============================================================
   💡 LIGHT AND GLOW (EDIT THESE)
   ============================================================ */

export const BLOOM_INTENSITY = 0.9;
export const BLOOM_THRESHOLD = 0.9; // only things about as bright as white glow
export const BLOOM_SMOOTHING = 0.25;

export const SCANLINE_DENSITY = 1.3;
export const SCANLINE_OPACITY = 0.07; // 0 turns the screen lines off
export const VIGNETTE_DARKNESS = 0.65; // how dark the corners of the picture get

export const AMBIENT_INTENSITY = 0.7;
export const KEY_LIGHT_INTENSITY = 1.4; // lights the pills
export const KEY_LIGHT_POSITION = [6, 8, 14];

/* ============================================================
   🐢 SMALL SCREENS AND SLOW MACHINES (EDIT THESE)
   ============================================================ */

export const NARROW_WIDTH = 700; // pixels; below this the low strand count is used
// When the frame rate sags the page draws fewer pixels. A frame rate under
// this is taken for a tab the browser has put to sleep, not for a slow
// machine, and changes nothing.
export const SLEEPING_TAB_FPS = 8;
