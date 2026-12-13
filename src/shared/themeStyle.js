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

export const DEFAULT_FONT = "'Segoe UI', system-ui, sans-serif";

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
