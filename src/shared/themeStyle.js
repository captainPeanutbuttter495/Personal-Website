// src/shared/themeStyle.js
// Optional looks a planet's theme can switch on for its navbar and panels.
// A theme that sets none of them gets the rounded glass look every page
// started with, so these only change the pages that ask.
//
//   fontFamily  - font for body text
//   headingFont - font for titles, buttons, tags and status chips
//   radius      - one corner radius for everything (0 for square corners)
//   bevel       - true for blocky buttons and panels: a black outline with a
//                 light edge top-left and a dark edge bottom-right
//   flatTitle   - true for a plain-colour panel title with a hard shadow,
//                 instead of the gradient
//   buttonColor, buttonHoverColor, buttonActiveColor
//               - button faces when bevel is on
//   glow        - true for a terminal look: thin outlines in the primary
//                 colour with a soft glow round them, and a glowing
//                 plain-colour panel title
//   ink         - true for ink on washi paper: thin ruled lines in the
//                 primary colour, a line under each button instead of a box
//                 round it, and a plain panel title
//   seal        - { text, color }: a small seal stamped at the head of each
//                 panel, the way a print is signed
//   bodyColor   - colour of the long text in the panels
//   backdropColor - what is laid over the scene behind an open panel

export const DEFAULT_FONT = "'Segoe UI', system-ui, sans-serif";

const DEFAULT_BODY_COLOR = "#d0d8e0";
const DEFAULT_BACKDROP = "rgba(26, 24, 32, 0.9)";

const OUTLINE = "#0B0A10";
const RAISED =
  "inset 2px 2px 0 rgba(255, 255, 255, 0.28), inset -2px -2px 0 rgba(0, 0, 0, 0.5)";
const SUNKEN =
  "inset 2px 2px 0 rgba(0, 0, 0, 0.5), inset -2px -2px 0 rgba(255, 255, 255, 0.16)";
const HARD_SHADOW = "2px 2px 0 rgba(0, 0, 0, 0.55)";

/** The theme's corner radius, or the usual one for that element. */
export function corner(theme, usual) {
  return theme.radius ?? usual;
}

/**
 * A blocky button's face, outline and edges. Null when the theme does not
 * use the bevel look, so the caller keeps its own style.
 */
export function bevelButton(theme, { active = false, hovered = false } = {}) {
  if (!theme.bevel) return null;

  const {
    buttonColor = "#3A3350",
    buttonHoverColor = "#5B4E86",
    buttonActiveColor = "#1F1B2C",
  } = theme;

  return {
    background: active
      ? buttonActiveColor
      : hovered
        ? buttonHoverColor
        : buttonColor,
    border: `2px solid ${OUTLINE}`,
    // A pressed button's edges swap over, so it looks pushed in.
    boxShadow: active ? SUNKEN : RAISED,
    textShadow: HARD_SHADOW,
    transform: "none",
  };
}

/** A whole panel standing out from the page. Null without the bevel look. */
export function bevelPanel(theme) {
  if (!theme.bevel) return null;
  return {
    border: `3px solid ${OUTLINE}`,
    boxShadow: `${RAISED}, 0 25px 50px -12px rgba(0, 0, 0, 0.5)`,
  };
}

/** A card set into its panel, like an inventory slot. Null without bevel. */
export function bevelSlot(theme) {
  if (!theme.bevel) return null;
  return {
    background: "rgba(0, 0, 0, 0.28)",
    border: `2px solid ${OUTLINE}`,
    boxShadow: SUNKEN,
  };
}

/** A panel title in one colour with a hard shadow. Null without flatTitle. */
export function flatTitle(theme) {
  if (!theme.flatTitle) return null;
  return {
    color: theme.primaryColor,
    textShadow: "3px 3px 0 rgba(0, 0, 0, 0.6)",
  };
}

/** The colour of a panel's long text. */
export function bodyColor(theme) {
  return theme.bodyColor ?? DEFAULT_BODY_COLOR;
}

/** What dims the scene behind an open panel. */
export function backdropColor(theme) {
  return theme.backdropColor ?? DEFAULT_BACKDROP;
}

/* The glow look. The theme's primaryColor has to be a six-digit hex colour:
   two more digits are added to it for how see-through each part is. */

/**
 * A terminal button: dark, outlined and lettered in the primary colour, and
 * lit up when pressed or under the pointer. Null when the theme does not use
 * the glow look, so the caller keeps its own style.
 */
export function glowButton(theme, { active = false, hovered = false } = {}) {
  if (!theme.glow) return null;
  const { primaryColor } = theme;

  return {
    background: active
      ? `${primaryColor}26`
      : hovered
        ? `${primaryColor}14`
        : "rgba(0, 0, 0, 0.55)",
    border: `1px solid ${active || hovered ? primaryColor : `${primaryColor}66`}`,
    color: primaryColor,
    boxShadow: active
      ? `0 0 14px ${primaryColor}80, inset 0 0 10px ${primaryColor}33`
      : hovered
        ? `0 0 10px ${primaryColor}59`
        : "none",
    textShadow: `0 0 6px ${primaryColor}99`,
    transform: "none",
  };
}

/** A whole panel with a glowing outline. Null without the glow look. */
export function glowPanel(theme) {
  if (!theme.glow) return null;
  const { primaryColor } = theme;
  return {
    border: `1px solid ${primaryColor}99`,
    boxShadow: `0 0 40px ${primaryColor}33, inset 0 0 60px ${primaryColor}0D, 0 25px 50px -12px rgba(0, 0, 0, 0.5)`,
  };
}

/** A card set into its panel, faintly lit from inside. Null without glow. */
export function glowSlot(theme) {
  if (!theme.glow) return null;
  const { primaryColor } = theme;
  return {
    background: "rgba(0, 0, 0, 0.45)",
    border: `1px solid ${primaryColor}40`,
    boxShadow: `inset 0 0 18px ${primaryColor}12`,
  };
}

/** A panel title in one glowing colour. Null without the glow look. */
export function glowTitle(theme) {
  if (!theme.glow) return null;
  return {
    color: theme.primaryColor,
    textShadow: `0 0 10px ${theme.primaryColor}B3`,
  };
}

/* The ink look. Like the glow look, it needs a six-digit hex primaryColor. */

/**
 * A button with no box round it: a brushed line underneath, which darkens
 * under the pointer and fills in when pressed. Null when the theme does not
 * use the ink look, so the caller keeps its own style.
 */
export function inkButton(theme, { active = false, hovered = false } = {}) {
  if (!theme.ink) return null;
  const { primaryColor } = theme;

  return {
    background: active
      ? `${primaryColor}1F`
      : hovered
        ? `${primaryColor}10`
        : "transparent",
    border: "1px solid transparent",
    boxShadow: `inset 0 -2px 0 ${
      active ? primaryColor : hovered ? `${primaryColor}99` : `${primaryColor}33`
    }`,
    transform: "none",
    letterSpacing: "0.06em",
  };
}

/**
 * A whole panel ruled like a mounted print: a thin line round it and a
 * fainter one just inside. Null without the ink look.
 */
export function inkPanel(theme) {
  if (!theme.ink) return null;
  const { primaryColor } = theme;
  return {
    border: `1px solid ${primaryColor}8C`,
    outline: `1px solid ${primaryColor}3D`,
    outlineOffset: "-9px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6)",
  };
}

/** A card with a brushed rule down its left edge. Null without ink. */
export function inkSlot(theme) {
  if (!theme.ink) return null;
  const { primaryColor } = theme;
  return {
    background: "rgba(255, 255, 255, 0.035)",
    border: `1px solid ${primaryColor}26`,
    boxShadow: `inset 3px 0 0 ${primaryColor}80`,
  };
}

/** A panel title in plain, widely spaced letters. Null without ink. */
export function inkTitle(theme) {
  if (!theme.ink) return null;
  return {
    color: theme.textColor ?? "#ffffff",
    letterSpacing: "0.08em",
  };
}

/**
 * The seal at the head of a panel: a small red stamp, set a little crooked
 * as a hand would set it. Null when the theme has no seal.
 */
export function sealStamp(theme) {
  if (!theme.seal) return null;
  return {
    flex: "none",
    width: "38px",
    height: "38px",
    display: "grid",
    placeItems: "center",
    background: theme.seal.color,
    color: "#FBEDE4",
    fontFamily: theme.headingFont,
    fontSize: "22px",
    fontWeight: "700",
    lineHeight: 1,
    borderRadius: "5px",
    transform: "rotate(-4deg)",
    boxShadow:
      "inset 0 0 0 2px rgba(251, 237, 228, 0.5), 0 2px 6px rgba(0, 0, 0, 0.4)",
    userSelect: "none",
  };
}
