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
//   prism       - true for a blacklight poster: black panels and buttons
//                 with a rainbow outline that turns slowly round them, and
//                 a panel title with red and blue fringes
//   prismFill   - the solid colour behind a prism panel or button; it has
//                 to be solid, or the rainbow shows through
//   dossier     - true for a crew file: dark panels with a registration mark
//                 in each corner, buttons like the tabs of a folder, and a
//                 panel title in capitals
//   titleFont   - font for the panel title alone, when it is not headingFont
//   patch       - { text }: a round stitched mission patch at the head of each
//                 panel
//   dialog      - true for the text box of a 16-bit game: pale panels and
//                 buttons with a dark outline and a coloured line just
//                 inside it, dark text, a small arrow beside the button the
//                 pointer is on, and a blinking arrow at the foot of a panel
//   hub         - true for the HSI Equity Innovation Hub's own site: flat
//                 panels and cards with a hairline border, a bar of plain
//                 text links with the open one filled in, solid buttons,
//                 and tags as outlined pills in a mono face. It reads these
//                 too: barColor (the navbar), hoverColor (behind a button
//                 under the pointer), ctaColor, ctaHoverColor and
//                 ctaTextColor (the solid buttons), monoFont (the tags), and
//                 colorScheme ("dark" or "light", for the scrollbar)
//   eyebrow     - a short line set small over each panel's title (hub only)
//   vitals      - true for a bedside monitor crossed with a scoreboard: dark
//                 panels on a faint graph-paper ground, a heartbeat trace
//                 under each panel title with a beating dot before it,
//                 navbar tabs in capitals with a row of lit segments under
//                 the open one, and tags as small squared readouts in a mono
//                 face. It reads these too: barColor (the navbar),
//                 pulseColor (the dot and the trace) and monoFont (the tags)
//   blueprint   - true for a sheet of a set of drawings: panels of dark
//                 drafting paper with a ruled grid and a second line just
//                 inside the border, a dimension line under each panel
//                 title, navbar tabs like the index tabs of the set, cards
//                 with a mark in one corner, and tags as small squared
//                 labels in a mono face. It reads these too: lineColor (the
//                 blue the drawing is ruled in), barColor (the navbar) and
//                 monoFont (the tags)
//   titleBlock  - [[label, value], ...]: the title block at the foot of each
//                 panel, as on a drawing; the panel adds its own sheet
//                 number (blueprint only)
//   bodyColor   - colour of the long text in the panels
//   backdropColor - what is laid over the scene behind an open panel

import { prefersReducedMotion } from "./warp";
import "./dialog.css";
import "./prism.css";
import "./vitals.css";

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

/* The prism look. Like the glow look, it needs a six-digit hex primaryColor.
   The turning of the rainbow is the prism-turn animation in prism.css. */

const RAINBOW =
  "#FF2D95, #FF9A00, #F7E600, #00D26A, #00B7FF, #8A4DFF, #FF2D95";
const DEFAULT_PRISM_FILL = "#0B0612";
const FRINGE = "-2px 0 #FF2D95, 2px 0 #00E5FF";

/**
 * A solid fill with the rainbow showing only as the outline round it. The
 * outline is the element's border, which has to be see-through for it.
 */
function prismEdge(fill) {
  return `linear-gradient(${fill}, ${fill}) padding-box, conic-gradient(from var(--prism-angle), ${RAINBOW}) border-box`;
}

/** The turning, in seconds a turn; none when motion is to be kept down. */
function prismTurn(seconds) {
  return prefersReducedMotion()
    ? "none"
    : `prism-turn ${seconds}s linear infinite`;
}

/**
 * A black button with a faint outline, which becomes the turning rainbow
 * when pressed or under the pointer. Null when the theme does not use the
 * prism look, so the caller keeps its own style.
 */
export function prismButton(theme, { active = false, hovered = false } = {}) {
  if (!theme.prism) return null;
  const { primaryColor, prismFill = DEFAULT_PRISM_FILL } = theme;
  const lit = active || hovered;

  return {
    background: lit ? prismEdge(prismFill) : "rgba(0, 0, 0, 0.55)",
    border: lit ? "1px solid transparent" : `1px solid ${primaryColor}59`,
    color: lit ? "#ffffff" : (theme.textColor ?? "#ffffff"),
    boxShadow: active
      ? `0 0 16px ${primaryColor}80`
      : hovered
        ? `0 0 10px ${primaryColor}4D`
        : "none",
    textShadow: active ? FRINGE : "none",
    transform: "none",
    animation: lit ? prismTurn(6) : "none",
  };
}

/** A whole panel with the rainbow turning round it. Null without prism. */
export function prismPanel(theme) {
  if (!theme.prism) return null;
  const { primaryColor, prismFill = DEFAULT_PRISM_FILL } = theme;
  return {
    background: prismEdge(prismFill),
    border: "2px solid transparent",
    boxShadow: `0 0 50px ${primaryColor}3D, 0 25px 50px -12px rgba(0, 0, 0, 0.6)`,
    animation: prismTurn(14),
    colorScheme: "dark", // a dark scrollbar, when the panel has one
  };
}

/** A card with a strip of the rainbow down its left edge. Null without prism. */
export function prismSlot(theme) {
  if (!theme.prism) return null;
  const { primaryColor } = theme;
  return {
    background: `linear-gradient(to bottom, ${RAINBOW}) left / 3px 100% no-repeat, rgba(255, 255, 255, 0.04)`,
    border: `1px solid ${primaryColor}33`,
  };
}

/** A white panel title with red and blue fringes. Null without prism. */
export function prismTitle(theme) {
  if (!theme.prism) return null;
  return {
    color: "#ffffff",
    textShadow: `${FRINGE}, 0 0 18px ${theme.primaryColor}99`,
    letterSpacing: "0.03em",
  };
}

/** The line under the navbar, as a rainbow. Null without prism. */
export function prismBar(theme) {
  if (!theme.prism) return null;
  return {
    borderBottom: "2px solid transparent",
    borderImage: `linear-gradient(90deg, ${RAINBOW}) 1`,
  };
}

/* The dossier look. Like the glow look, it needs a six-digit hex primaryColor. */

const DEFAULT_DOSSIER_FILL = "#0A1626";
const DEFAULT_DOSSIER_FILL_2 = "#060D18";

/**
 * A folder tab: capitals, a thin outline, and filled in with the primary
 * colour when it is the open one. Null when the theme does not use the
 * dossier look, so the caller keeps its own style.
 */
export function dossierButton(theme, { active = false, hovered = false } = {}) {
  if (!theme.dossier) return null;
  const { primaryColor } = theme;

  return {
    background: active
      ? primaryColor
      : hovered
        ? `${primaryColor}1F`
        : "rgba(4, 10, 20, 0.45)",
    border: `1px solid ${active || hovered ? primaryColor : `${primaryColor}4D`}`,
    color: active ? "#06101D" : (theme.textColor ?? "#ffffff"),
    boxShadow: active ? `0 0 14px ${primaryColor}59` : "none",
    transform: "none",
    textTransform: "uppercase",
    letterSpacing: "0.12em",
    fontWeight: "600",
  };
}

/**
 * A whole panel as a page of the file: a thin outline, and a registration
 * mark in each corner. Null without the dossier look.
 */
export function dossierPanel(theme) {
  if (!theme.dossier) return null;
  const {
    primaryColor,
    backgroundColor = DEFAULT_DOSSIER_FILL,
    secondaryBackground = DEFAULT_DOSSIER_FILL_2,
  } = theme;

  const ink = `${primaryColor}CC`;
  const line = `linear-gradient(${ink}, ${ink})`;
  // Two short strokes meeting in each corner.
  const marks = ["left 10px top 10px", "right 10px top 10px", "left 10px bottom 10px", "right 10px bottom 10px"]
    .flatMap((corner) => [
      `${line} ${corner} / 20px 2px no-repeat`,
      `${line} ${corner} / 2px 20px no-repeat`,
    ])
    .join(", ");

  return {
    background: `${marks}, linear-gradient(160deg, ${backgroundColor} 0%, ${secondaryBackground} 100%)`,
    border: `1px solid ${primaryColor}59`,
    boxShadow: `0 0 50px ${primaryColor}1F, 0 25px 50px -12px rgba(0, 0, 0, 0.6)`,
    colorScheme: "dark", // a dark scrollbar, when the panel has one
  };
}

/** A card with a rule along its top, like a form's field. Null without dossier. */
export function dossierSlot(theme) {
  if (!theme.dossier) return null;
  const { primaryColor } = theme;
  return {
    background: "rgba(255, 255, 255, 0.035)",
    border: `1px solid ${primaryColor}26`,
    boxShadow: `inset 0 2px 0 ${primaryColor}80`,
  };
}

/** A panel title in widely spaced capitals. Null without the dossier look. */
export function dossierTitle(theme) {
  if (!theme.dossier) return null;
  return {
    color: theme.textColor ?? "#ffffff",
    fontFamily: theme.titleFont ?? theme.headingFont,
    fontWeight: "400",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
  };
}

/**
 * The mission patch at the head of a panel: a round badge with a line of
 * stitching just inside its edge. Null when the theme has no patch.
 */
export function missionPatch(theme) {
  if (!theme.patch) return null;
  const { primaryColor = "#60A5FA" } = theme;
  return {
    flex: "none",
    width: "46px",
    height: "46px",
    display: "grid",
    placeItems: "center",
    background: `radial-gradient(circle at 35% 30%, ${primaryColor}59, #071224 70%)`,
    color: "#F3F8FF",
    fontFamily: theme.titleFont ?? theme.headingFont,
    fontSize: "17px",
    lineHeight: 1,
    letterSpacing: "0.04em",
    borderRadius: "50%",
    border: `2px solid ${primaryColor}`,
    outline: "1px dashed rgba(243, 248, 255, 0.6)",
    outlineOffset: "-6px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.5)",
    userSelect: "none",
  };
}

/* The dialog look. Its panels are pale, so the theme's textColor is a dark
   ink and its primaryColor has to read on a pale ground. */

const DEFAULT_DIALOG_PAPER = "#F6F3E4";
const DEFAULT_DIALOG_INK = "#22263A";

/** The pale ground and the dark ink of a dialog theme. */
function dialogColors(theme) {
  return {
    paper: theme.backgroundColor ?? DEFAULT_DIALOG_PAPER,
    shade: theme.secondaryBackground ?? theme.backgroundColor ?? DEFAULT_DIALOG_PAPER,
    ink: theme.textColor ?? DEFAULT_DIALOG_INK,
  };
}

/**
 * A menu item: a pale box with a dark outline and a coloured line inside
 * it, filled in with the primary colour when it is the open one. It changes
 * at once, with no easing. Null when the theme does not use the dialog look,
 * so the caller keeps its own style.
 */
export function dialogButton(theme, { active = false, hovered = false } = {}) {
  if (!theme.dialog) return null;
  const { primaryColor } = theme;
  const { paper, shade, ink } = dialogColors(theme);

  return {
    background: active ? primaryColor : hovered ? shade : paper,
    border: `2px solid ${ink}`,
    color: active ? paper : ink,
    boxShadow: `inset 0 0 0 2px ${active ? paper : primaryColor}`,
    textShadow: "none",
    transform: "none",
    transition: "none",
  };
}

/**
 * The arrow beside a menu item, shown while the pointer is on it or it is
 * the open one. It keeps its place when hidden, so the button does not
 * change size. Null without the dialog look.
 */
export function dialogCursor(theme, { active = false, hovered = false } = {}) {
  if (!theme.dialog) return null;
  const { paper } = dialogColors(theme);
  return {
    marginRight: "7px",
    fontSize: "9px",
    color: active ? paper : (theme.accentColor ?? theme.primaryColor),
    visibility: active || hovered ? "visible" : "hidden",
  };
}

/** The bar the menu sits on: dark, so the pale buttons stand off it. Null without dialog. */
export function dialogBar(theme) {
  if (!theme.dialog) return null;
  const { ink } = dialogColors(theme);
  return {
    background: "rgba(8, 10, 28, 0.55)",
    borderBottom: `3px solid ${ink}`,
  };
}

/**
 * A whole panel as a text box: pale, with a dark outline, a gap, and a
 * coloured line inside. Null without the dialog look.
 */
export function dialogPanel(theme) {
  if (!theme.dialog) return null;
  const { primaryColor } = theme;
  const { paper, ink } = dialogColors(theme);
  return {
    background: paper,
    border: `3px solid ${ink}`,
    boxShadow: `inset 0 0 0 3px ${paper}, inset 0 0 0 6px ${primaryColor}, 0 25px 50px -12px rgba(0, 0, 0, 0.6)`,
    color: ink,
    colorScheme: "light", // a light scrollbar, when the panel has one
  };
}

/** A card with a thin dark outline. Null without the dialog look. */
export function dialogSlot(theme) {
  if (!theme.dialog) return null;
  const { ink } = dialogColors(theme);
  return {
    background: "rgba(34, 38, 58, 0.05)",
    border: `2px solid ${ink}40`,
  };
}

/** A panel title in plain dark ink. Null without the dialog look. */
export function dialogTitle(theme) {
  if (!theme.dialog) return null;
  return {
    color: dialogColors(theme).ink,
    letterSpacing: "0.02em",
  };
}

/** The panel's close button, in ink on the pale ground. Null without dialog. */
export function dialogClose(theme) {
  if (!theme.dialog) return null;
  const { ink } = dialogColors(theme);
  return {
    background: "transparent",
    border: `2px solid ${ink}`,
    color: ink,
  };
}

/**
 * The arrow at the foot of a panel, which blinks as a text box's does (the
 * blinking is the dialog-more class in dialog.css). Null without dialog.
 */
export function dialogMore(theme) {
  if (!theme.dialog) return null;
  return {
    marginTop: "18px",
    textAlign: "right",
    fontSize: "14px",
    lineHeight: 1,
    color: theme.accentColor ?? theme.primaryColor,
    userSelect: "none",
  };
}

/* The hub look. Its colours all come from the theme, so one page can have a
   dark theme and a light one and switch between them. */

const HUB_BUTTON_RADIUS = "12px";
const HUB_CARD_RADIUS = "14px";

/** The navbar: a flat bar with a hairline under it. Null without the hub look. */
export function hubBar(theme) {
  if (!theme.hub) return null;
  return {
    background: theme.barColor ?? theme.backgroundColor,
    borderBottom: `1px solid ${theme.borderColor}`,
    transition: "background 0.6s ease, border-color 0.6s ease",
  };
}

/**
 * A link in the bar: plain text, faintly backed under the pointer, and
 * filled in with the button colour when it is the open one. With `outline`
 * it is the site's second kind of button instead: a thin line round it.
 * Null when the theme does not use the hub look, so the caller keeps its own
 * style.
 */
export function hubButton(
  theme,
  { active = false, hovered = false, outline = false } = {},
) {
  if (!theme.hub) return null;
  const { textColor, hoverColor, ctaColor, ctaTextColor } = theme;

  return {
    background: active ? ctaColor : hovered ? hoverColor : "transparent",
    border: `1px solid ${outline && !active ? textColor : "transparent"}`,
    borderRadius: HUB_BUTTON_RADIUS,
    color: active ? ctaTextColor : textColor,
    fontWeight: active || outline ? "600" : "500",
    boxShadow: "none",
    transform: "none",
    transition: "background 0.2s ease, color 0.2s ease",
  };
}

/** A whole panel: a flat card with a hairline round it. Null without hub. */
export function hubPanel(theme) {
  if (!theme.hub) return null;
  return {
    background: theme.backgroundColor,
    border: `1px solid ${theme.borderColor}`,
    borderRadius: HUB_CARD_RADIUS,
    boxShadow: "0 8px 8px rgba(0, 0, 0, 0.18), 0 25px 50px -12px rgba(0, 0, 0, 0.4)",
    color: theme.textColor,
    colorScheme: theme.colorScheme ?? "dark", // the scrollbar, when the panel has one
  };
}

/** The line under a panel's title, as a hairline. Null without hub. */
export function hubRule(theme) {
  if (!theme.hub) return null;
  return { borderBottom: `1px solid ${theme.borderColor}` };
}

/** The small line over a panel's title. Null without hub, or with no eyebrow. */
export function hubEyebrow(theme) {
  if (!theme.hub || !theme.eyebrow) return null;
  return {
    marginBottom: "4px",
    fontSize: "14px",
    fontWeight: "600",
    lineHeight: 1.5,
    color: theme.primaryColor,
  };
}

/** A panel title in plain bold type. Null without hub. */
export function hubTitle(theme) {
  if (!theme.hub) return null;
  return {
    color: theme.textColor,
    fontWeight: "700",
    lineHeight: 1.2,
  };
}

/** A card inside a panel: the ground colour, with a hairline. Null without hub. */
export function hubSlot(theme) {
  if (!theme.hub) return null;
  return {
    background: theme.secondaryBackground,
    border: `1px solid ${theme.borderColor}`,
    borderRadius: HUB_BUTTON_RADIUS,
  };
}

/** A tag: a pill with a thin outline, in the mono face. Null without hub. */
export function hubTag(theme) {
  if (!theme.hub) return null;
  return {
    background: "transparent",
    border: "1px solid currentColor",
    borderRadius: "999px",
    color: theme.textColor,
    fontFamily: theme.monoFont ?? theme.headingFont,
    lineHeight: 1.5,
  };
}

/** A solid button, darker under the pointer. Null without hub. */
export function hubCta(theme, { hovered = false } = {}) {
  if (!theme.hub) return null;
  return {
    background: hovered ? theme.ctaHoverColor : theme.ctaColor,
    color: theme.ctaTextColor,
    borderRadius: HUB_BUTTON_RADIUS,
    padding: "12px 24px",
    fontSize: "16px",
    fontWeight: "600",
    lineHeight: 1.5,
    boxShadow: "none",
    transform: "none",
    transition: "background 0.2s ease",
  };
}

/** The panel's close button. Null without hub. */
export function hubClose(theme) {
  if (!theme.hub) return null;
  return {
    background: theme.hoverColor,
    color: theme.textColor,
    borderRadius: HUB_BUTTON_RADIUS,
  };
}

/* The vitals look. Like the glow look, it needs a six-digit hex primaryColor.
   The sweep along the trace and the beating of the dot are in vitals.css. */

const DEFAULT_VITALS_FILL = "#07111C";
const DEFAULT_VITALS_FILL_2 = "#040A12";
const DEFAULT_PULSE = "#FF6384";

/** One heartbeat as a line, to be laid end to end along a panel's header. */
function traceImage(color) {
  const beat =
    "M0 14 H52 l4 -3 4 3 h6 l3 3 5 -15 5 19 3 -7 h8 q6 -7 12 0 H160";
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='24' viewBox='0 0 160 24'>" +
    `<path d='${beat}' fill='none' stroke='${color}' stroke-width='1.6' stroke-linejoin='round' stroke-linecap='round'/>` +
    "</svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** The navbar: nearly black, with a thin line under it. Null without vitals. */
export function vitalsBar(theme) {
  if (!theme.vitals) return null;
  return {
    background: theme.barColor ?? "rgba(3, 8, 14, 0.84)",
    borderBottom: `1px solid ${theme.primaryColor}40`,
  };
}

/**
 * A tab: capitals with no box round them, and a row of segments underneath
 * that light up when it is the open one, as on a scoreboard. Null when the
 * theme does not use the vitals look, so the caller keeps its own style.
 */
export function vitalsButton(theme, { active = false, hovered = false } = {}) {
  if (!theme.vitals) return null;
  const { primaryColor } = theme;
  const segment = active
    ? primaryColor
    : hovered
      ? `${primaryColor}80`
      : `${primaryColor}26`;

  return {
    background: `linear-gradient(90deg, ${segment} 72%, transparent 72%) left bottom / 9px 3px repeat-x, ${
      hovered && !active ? `${primaryColor}12` : "transparent"
    }`,
    border: "1px solid transparent",
    color: active ? primaryColor : (theme.textColor ?? "#ffffff"),
    boxShadow: "none",
    textShadow: active ? `0 0 12px ${primaryColor}8C` : "none",
    transform: "none",
    padding: "10px 14px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontWeight: "600",
  };
}

/** A whole panel: dark, ruled like graph paper, with a thin outline. Null without vitals. */
export function vitalsPanel(theme) {
  if (!theme.vitals) return null;
  const {
    primaryColor,
    backgroundColor = DEFAULT_VITALS_FILL,
    secondaryBackground = DEFAULT_VITALS_FILL_2,
  } = theme;
  const rule = `${primaryColor}0F`;

  return {
    background: `linear-gradient(${rule} 1px, transparent 1px) 0 0 / 100% 22px, linear-gradient(90deg, ${rule} 1px, transparent 1px) 0 0 / 22px 100%, linear-gradient(160deg, ${backgroundColor} 0%, ${secondaryBackground} 100%)`,
    border: `1px solid ${primaryColor}59`,
    boxShadow: `0 0 46px ${primaryColor}1A, 0 25px 50px -12px rgba(0, 0, 0, 0.65)`,
    colorScheme: "dark", // a dark scrollbar, when the panel has one
  };
}

/**
 * The foot of a panel's header: a heartbeat trace in place of the straight
 * line (the vitals-rule class in vitals.css sweeps along it). Null without
 * vitals.
 */
export function vitalsRule(theme) {
  if (!theme.vitals) return null;
  return {
    position: "relative",
    overflow: "hidden",
    borderBottom: "none",
    paddingBottom: "32px",
    background: `${traceImage(theme.pulseColor ?? DEFAULT_PULSE)} left bottom / 160px 24px repeat-x`,
    // What the sweep wipes the trace out with: the panel's own colour.
    "--vitals-fill": theme.backgroundColor ?? DEFAULT_VITALS_FILL,
  };
}

/**
 * The dot before a panel's title, which beats (the vitals-dot class in
 * vitals.css). Null without vitals.
 */
export function vitalsDot(theme) {
  if (!theme.vitals) return null;
  const pulse = theme.pulseColor ?? DEFAULT_PULSE;
  return {
    flex: "none",
    width: "11px",
    height: "11px",
    borderRadius: "50%",
    background: pulse,
    boxShadow: `0 0 12px ${pulse}`,
  };
}

/** A panel title in capitals. Null without vitals. */
export function vitalsTitle(theme) {
  if (!theme.vitals) return null;
  return {
    color: theme.textColor ?? "#ffffff",
    fontFamily: theme.titleFont ?? theme.headingFont,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  };
}

/** A card with a row of ticks along its top, like a scale. Null without vitals. */
export function vitalsSlot(theme) {
  if (!theme.vitals) return null;
  const { primaryColor } = theme;
  return {
    background: `repeating-linear-gradient(90deg, ${primaryColor}73 0 1px, transparent 1px 11px) left top / 100% 5px no-repeat, rgba(255, 255, 255, 0.035)`,
    border: `1px solid ${primaryColor}26`,
  };
}

/** A tag as a small readout: squared, outlined, in the mono face. Null without vitals. */
export function vitalsTag(theme) {
  if (!theme.vitals) return null;
  const { primaryColor } = theme;
  return {
    background: "rgba(2, 6, 11, 0.7)",
    border: `1px solid ${primaryColor}4D`,
    borderRadius: "3px",
    color: primaryColor,
    fontFamily: theme.monoFont ?? theme.headingFont,
    fontSize: "11.5px",
    letterSpacing: "0.03em",
  };
}

/** The panel's close button: an outline. Null without vitals. */
export function vitalsClose(theme) {
  if (!theme.vitals) return null;
  return {
    background: "transparent",
    border: `1px solid ${theme.primaryColor}59`,
    color: theme.textColor ?? "#ffffff",
  };
}

/* The blueprint look. Like the glow look, it needs a six-digit hex
   primaryColor, and its lineColor, if one is given, has to be the same. */

const DEFAULT_BLUEPRINT_PAPER = "#0B1626";
const DEFAULT_BLUEPRINT_PAPER_2 = "#070F1C";
const DEFAULT_BLUEPRINT_LINE = "#8FB4D9";
const BLUEPRINT_RADIUS = "2px";

/** The blue the drawing is ruled in. */
function blueprintLine(theme) {
  return theme.lineColor ?? DEFAULT_BLUEPRINT_LINE;
}

/** An arrowhead for the end of a dimension line, pointing left or right. */
function arrowImage(color, pointing) {
  const shape = pointing === "left" ? "M0 4.5 9 0V9Z" : "M9 4.5 0 0V9Z";
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='9' height='9' viewBox='0 0 9 9'>" +
    `<path d='${shape}' fill='${color}'/>` +
    "</svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** The navbar: nearly black, with a ruled line under it. Null without blueprint. */
export function blueprintBar(theme) {
  if (!theme.blueprint) return null;
  return {
    background: theme.barColor ?? "rgba(4, 9, 17, 0.86)",
    borderBottom: `1px solid ${blueprintLine(theme)}59`,
  };
}

/**
 * A tab of a set of drawings: capitals in a thin box with a heavier top
 * edge, filled in with the primary colour when it is the open one. Null
 * when the theme does not use the blueprint look, so the caller keeps its
 * own style.
 */
export function blueprintButton(theme, { active = false, hovered = false } = {}) {
  if (!theme.blueprint) return null;
  const { primaryColor } = theme;
  const line = blueprintLine(theme);
  const edge = active ? primaryColor : hovered ? line : `${line}59`;

  return {
    background: active ? primaryColor : hovered ? `${line}24` : `${line}0A`,
    border: `1px solid ${edge}`,
    borderTop: `3px solid ${active ? primaryColor : hovered ? line : `${line}8C`}`,
    borderRadius: BLUEPRINT_RADIUS,
    color: active ? "#0A1220" : (theme.textColor ?? "#ffffff"),
    boxShadow: active ? `0 0 14px ${primaryColor}40` : "none",
    transform: "none",
    padding: "8px 16px 9px",
    fontSize: "12.5px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
  };
}

/**
 * A whole panel as a sheet: dark paper ruled in small squares with every
 * fifth line heavier, a border, and a second line just inside it. Null
 * without the blueprint look.
 */
export function blueprintPanel(theme) {
  if (!theme.blueprint) return null;
  const {
    backgroundColor = DEFAULT_BLUEPRINT_PAPER,
    secondaryBackground = DEFAULT_BLUEPRINT_PAPER_2,
  } = theme;
  const line = blueprintLine(theme);
  const fine = `${line}0B`;
  const heavy = `${line}17`;

  return {
    background: [
      `linear-gradient(${heavy} 1px, transparent 1px) 0 0 / 100% 100px`,
      `linear-gradient(90deg, ${heavy} 1px, transparent 1px) 0 0 / 100px 100%`,
      `linear-gradient(${fine} 1px, transparent 1px) 0 0 / 100% 20px`,
      `linear-gradient(90deg, ${fine} 1px, transparent 1px) 0 0 / 20px 100%`,
      `linear-gradient(160deg, ${backgroundColor} 0%, ${secondaryBackground} 100%)`,
    ].join(", "),
    border: `1px solid ${line}80`,
    outline: `1px solid ${line}33`,
    outlineOffset: "-8px",
    borderRadius: BLUEPRINT_RADIUS,
    boxShadow: `0 0 50px ${line}14, 0 25px 50px -12px rgba(0, 0, 0, 0.65)`,
    colorScheme: "dark", // a dark scrollbar, when the panel has one
  };
}

/**
 * The foot of a panel's header: a dimension line in place of the plain one,
 * with a tick and an arrowhead at each end. Null without blueprint.
 */
export function blueprintRule(theme) {
  if (!theme.blueprint) return null;
  const { primaryColor } = theme;
  const tick = `linear-gradient(${primaryColor}, ${primaryColor})`;
  const run = `linear-gradient(${primaryColor}99, ${primaryColor}99)`;

  return {
    borderBottom: "none",
    paddingBottom: "24px",
    background: [
      `${arrowImage(primaryColor, "left")} left 1px bottom 2px / 9px 9px no-repeat`,
      `${arrowImage(primaryColor, "right")} right 1px bottom 2px / 9px 9px no-repeat`,
      `${tick} left bottom / 1px 13px no-repeat`,
      `${tick} right bottom / 1px 13px no-repeat`,
      `${run} left 0 bottom 6px / 100% 1px no-repeat`,
    ].join(", "),
  };
}

/** A panel title in stencilled capitals. Null without blueprint. */
export function blueprintTitle(theme) {
  if (!theme.blueprint) return null;
  return {
    color: theme.textColor ?? "#ffffff",
    fontFamily: theme.titleFont ?? theme.headingFont,
    fontWeight: "400",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  };
}

/** A card with a mark in its top left corner, as a detail is marked on a drawing. Null without blueprint. */
export function blueprintSlot(theme) {
  if (!theme.blueprint) return null;
  const { primaryColor } = theme;
  const line = blueprintLine(theme);
  const mark = `linear-gradient(${primaryColor}, ${primaryColor})`;
  return {
    background: `${mark} left top / 18px 2px no-repeat, ${mark} left top / 2px 18px no-repeat, ${line}0B`,
    border: `1px solid ${line}38`,
    borderRadius: BLUEPRINT_RADIUS,
  };
}

/** A tag as a small label: squared, outlined, in the mono face. Null without blueprint. */
export function blueprintTag(theme) {
  if (!theme.blueprint) return null;
  const line = blueprintLine(theme);
  return {
    background: "transparent",
    border: `1px solid ${line}66`,
    borderRadius: BLUEPRINT_RADIUS,
    color: line,
    fontFamily: theme.monoFont ?? theme.headingFont,
    fontSize: "11.5px",
    letterSpacing: "0.05em",
    textTransform: "uppercase",
  };
}

/** The panel's close button: an outline. Null without blueprint. */
export function blueprintClose(theme) {
  if (!theme.blueprint) return null;
  return {
    background: "transparent",
    border: `1px solid ${blueprintLine(theme)}66`,
    color: theme.textColor ?? "#ffffff",
  };
}

/**
 * The title block at the foot of a panel: a row of small boxes, each a
 * label over its value. Returns the styles of the row, a box and a label.
 * Null without blueprint, or with no titleBlock.
 */
export function blueprintBlock(theme) {
  if (!theme.blueprint || !theme.titleBlock) return null;
  const line = blueprintLine(theme);
  return {
    row: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(118px, 1fr))",
      gap: "1px", // the rule between two boxes: the row's own colour shows through
      marginTop: "28px",
      background: `${line}4D`,
      border: `1px solid ${line}66`,
      fontFamily: theme.monoFont ?? theme.headingFont,
      fontSize: "12px",
      lineHeight: 1.35,
      letterSpacing: "0.05em",
      textTransform: "uppercase",
      color: theme.textColor ?? "#ffffff",
      userSelect: "none",
    },
    box: {
      padding: "7px 10px 6px",
      background: theme.secondaryBackground ?? DEFAULT_BLUEPRINT_PAPER_2,
    },
    label: {
      display: "block",
      marginBottom: "1px",
      fontSize: "9.5px",
      letterSpacing: "0.14em",
      color: line,
    },
  };
}
