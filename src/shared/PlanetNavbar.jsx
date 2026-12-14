// src/shared/PlanetNavbar.jsx
import { useEffect, useRef, useState } from "react";

import {
  DEFAULT_FONT,
  bevelButton,
  blueprintBar,
  blueprintButton,
  corner,
  dialogBar,
  dialogButton,
  dialogCursor,
  dossierButton,
  glowButton,
  hubBar,
  hubButton,
  inkButton,
  prismBar,
  prismButton,
  vitalsBar,
  vitalsButton,
} from "./themeStyle";
import { PHONE_SCREEN, useMediaQuery } from "./useMediaQuery";

// Stand for the back button and the menu button in the hover state, next to
// the nav item ids.
const BACK = Symbol("back");
const MENU = Symbol("menu");

// On a phone: the gap between the bar and the list dropped down from it, and
// the room kept clear under the list.
const MENU_GAP = 6;
const MENU_MARGIN = 12;

/**
 * Navbar shown on every planet page
 * Features glassmorphism styling and props-based theming. On a phone the nav
 * items fold away behind a "Menu" button, which drops them down as a list.
 *
 * @param {Object} props
 * @param {Array} props.items - Array of { id, label } for nav items
 * @param {string} props.activeItem - Currently active item id
 * @param {Function} props.onItemSelect - Callback when item is selected
 * @param {Function} props.onBack - Callback for back button
 * @param {Object} props.theme - Theme colors { primaryColor, backgroundColor,
 *   textColor }, plus the optional looks listed in themeStyle.js
 */
export default function PlanetNavbar({
  items = [],
  activeItem,
  onItemSelect,
  onBack,
  theme = {},
}) {
  const [hoveredItem, setHoveredItem] = useState(null);
  // On a phone the items are a list dropped down from the bar, at `top`
  // pixels down the screen and no taller than `height`. Null while folded.
  const phone = useMediaQuery(PHONE_SCREEN);
  const [menu, setMenu] = useState(null);
  const bar = useRef(null);
  const list = useRef(null);
  const menuOpen = phone && menu !== null;

  const {
    primaryColor = "#FFB7C5",
    backgroundColor = "rgba(45, 43, 58, 0.7)",
    textColor = "#ffffff",
    borderColor = "rgba(255, 183, 197, 0.2)",
  } = theme;

  const backHovered = hoveredItem === BACK;
  const menuHovered = hoveredItem === MENU;

  // The dropped-down list folds away on Esc, on a press anywhere outside it,
  // and when the screen changes shape under it.
  useEffect(() => {
    if (!menuOpen) return;

    const close = () => setMenu(null);
    const onKeyDown = (e) => {
      if (e.key === "Escape") close();
    };
    const onPointerDown = (e) => {
      const inside =
        bar.current?.contains(e.target) || list.current?.contains(e.target);
      if (!inside) close();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", close);
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    if (menuOpen) {
      setMenu(null);
      return;
    }
    // Measured as it opens: the bar's height differs from look to look.
    const top = bar.current.getBoundingClientRect().bottom + MENU_GAP;
    setMenu({ top, height: window.innerHeight - top - MENU_MARGIN });
  };

  const selectItem = (id) => {
    setMenu(null);
    // A tap leaves the pointer "on" the button; let go of it.
    setHoveredItem(null);
    onItemSelect(id);
  };

  // The bar's own look, which the dropped-down list shares.
  const barLook = {
    background: backgroundColor,
    borderBottom: `${theme.bevel ? 3 : 1}px solid ${borderColor}`,
    ...prismBar(theme),
    ...dialogBar(theme),
    ...hubBar(theme),
    ...vitalsBar(theme),
    ...blueprintBar(theme),
  };

  // One nav item's button, in the theme's look.
  const itemStyle = ({ active = false, hovered = false } = {}) => ({
    padding: "10px 20px",
    borderRadius: corner(theme, "10px"),
    background: active
      ? `linear-gradient(135deg, ${primaryColor}40, ${primaryColor}20)`
      : hovered
        ? "rgba(255, 255, 255, 0.12)"
        : "rgba(255, 255, 255, 0.05)",
    border: active
      ? `1px solid ${primaryColor}`
      : "1px solid rgba(255, 255, 255, 0.1)",
    color: active ? primaryColor : textColor,
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: active ? "600" : "500",
    fontFamily: theme.headingFont,
    transition: "all 0.25s ease",
    transform: hovered && !active ? "translateY(-1px)" : "none",
    boxShadow: active
      ? `0 4px 12px ${primaryColor}30`
      : hovered
        ? "0 2px 8px rgba(0, 0, 0, 0.2)"
        : "none",
    ...bevelButton(theme, { active, hovered }),
    ...glowButton(theme, { active, hovered }),
    ...inkButton(theme, { active, hovered }),
    ...prismButton(theme, { active, hovered }),
    ...dossierButton(theme, { active, hovered }),
    ...dialogButton(theme, { active, hovered }),
    ...hubButton(theme, { active, hovered }),
    ...vitalsButton(theme, { active, hovered }),
    ...blueprintButton(theme, { active, hovered }),
  });

  const itemButtons = items.map((item) => {
    const isActive = activeItem === item.id;
    const isHovered = hoveredItem === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => selectItem(item.id)}
        onMouseEnter={() => setHoveredItem(item.id)}
        onMouseLeave={() => setHoveredItem(null)}
        style={{
          ...itemStyle({ active: isActive, hovered: isHovered }),
          // In the dropped-down list each item is a full line.
          ...(phone && { width: "100%", textAlign: "left" }),
        }}
      >
        {theme.dialog && (
          <span
            aria-hidden="true"
            style={dialogCursor(theme, {
              active: isActive,
              hovered: isHovered,
            })}
          >
            {"\u25B6"}
          </span>
        )}
        {item.label}
      </button>
    );
  });

  return (
    <>
      <nav
        ref={bar}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: phone ? "8px 12px" : "12px 24px",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          fontFamily: theme.fontFamily ?? DEFAULT_FONT,
          ...barLook,
        }}
      >
        {/* Back button */}
        <button
          type="button"
          onClick={onBack}
          onMouseEnter={() => setHoveredItem(BACK)}
          onMouseLeave={() => setHoveredItem(null)}
          style={{
            padding: "10px 18px",
            borderRadius: corner(theme, "10px"),
            background: backHovered
              ? "rgba(255, 255, 255, 0.15)"
              : "rgba(255, 255, 255, 0.08)",
            border: `1px solid ${
              backHovered ? primaryColor : "rgba(255, 255, 255, 0.15)"
            }`,
            color: textColor,
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            fontFamily: theme.headingFont,
            transition: "all 0.2s ease",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            ...bevelButton(theme, { hovered: backHovered }),
            ...glowButton(theme, { hovered: backHovered }),
            ...inkButton(theme, { hovered: backHovered }),
            ...prismButton(theme, { hovered: backHovered }),
            ...dossierButton(theme, { hovered: backHovered }),
            ...dialogButton(theme, { hovered: backHovered }),
            ...hubButton(theme, { hovered: backHovered, outline: true }),
            ...vitalsButton(theme, { hovered: backHovered }),
            ...blueprintButton(theme, { hovered: backHovered }),
          }}
        >
          <span style={{ fontSize: "16px" }}>←</span>
          Back
        </button>

        {phone ? (
          /* A phone: one button that drops the nav items down as a list. */
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="planet-nav-menu"
            onClick={toggleMenu}
            onMouseEnter={() => setHoveredItem(MENU)}
            onMouseLeave={() => setHoveredItem(null)}
            style={{
              ...itemStyle({ hovered: menuHovered || menuOpen }),
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            Menu
            {/* A small arrow: points down when folded, up when dropped down. */}
            <span
              aria-hidden="true"
              style={{
                width: "7px",
                height: "7px",
                marginTop: menuOpen ? "4px" : "-4px",
                borderRight: "1.5px solid currentColor",
                borderBottom: "1.5px solid currentColor",
                transform: `rotate(${menuOpen ? -135 : 45}deg)`,
              }}
            />
          </button>
        ) : (
          <>
            {/* Nav items */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              {itemButtons}
            </div>

            {/* Spacer for symmetry */}
            <div style={{ width: "90px" }} />
          </>
        )}
      </nav>

      {/* A phone: the nav items, dropped down under the bar. It is not inside
          the bar, so that its own blur falls on the scene behind it. */}
      {menuOpen && (
        <div
          ref={list}
          id="planet-nav-menu"
          style={{
            position: "fixed",
            top: `${menu.top}px`,
            right: "8px",
            zIndex: 100,
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            boxSizing: "border-box",
            minWidth: "190px",
            maxWidth: "calc(100vw - 16px)",
            maxHeight: `${menu.height}px`,
            overflowY: "auto",
            padding: "8px",
            background: barLook.background,
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            // The line under the bar, drawn all the way round.
            border: barLook.borderBottom,
            borderImage: barLook.borderImage,
            borderRadius: corner(theme, "12px"),
            boxShadow: "0 12px 28px rgba(0, 0, 0, 0.45)",
            fontFamily: theme.fontFamily ?? DEFAULT_FONT,
          }}
        >
          {itemButtons}
        </div>
      )}
    </>
  );
}
