// src/shared/PlanetNavbar.jsx
import { useState } from "react";

import {
  DEFAULT_FONT,
  bevelButton,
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
} from "./themeStyle";

// Stands for the back button in the hover state, next to the nav item ids.
const BACK = Symbol("back");

/**
 * Navbar shown on every planet page
 * Features glassmorphism styling and props-based theming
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

  const {
    primaryColor = "#FFB7C5",
    backgroundColor = "rgba(45, 43, 58, 0.7)",
    textColor = "#ffffff",
    borderColor = "rgba(255, 183, 197, 0.2)",
  } = theme;

  const backHovered = hoveredItem === BACK;

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 24px",
        background: backgroundColor,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: `${theme.bevel ? 3 : 1}px solid ${borderColor}`,
        fontFamily: theme.fontFamily ?? DEFAULT_FONT,
        ...prismBar(theme),
        ...dialogBar(theme),
        ...hubBar(theme),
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
        }}
      >
        <span style={{ fontSize: "16px" }}>←</span>
        Back
      </button>

      {/* Nav items */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {items.map((item) => {
          const isActive = activeItem === item.id;
          const isHovered = hoveredItem === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onItemSelect(item.id)}
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
              style={{
                padding: "10px 20px",
                borderRadius: corner(theme, "10px"),
                background: isActive
                  ? `linear-gradient(135deg, ${primaryColor}40, ${primaryColor}20)`
                  : isHovered
                    ? "rgba(255, 255, 255, 0.12)"
                    : "rgba(255, 255, 255, 0.05)",
                border: isActive
                  ? `1px solid ${primaryColor}`
                  : "1px solid rgba(255, 255, 255, 0.1)",
                color: isActive ? primaryColor : textColor,
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: isActive ? "600" : "500",
                fontFamily: theme.headingFont,
                transition: "all 0.25s ease",
                transform: isHovered && !isActive ? "translateY(-1px)" : "none",
                boxShadow: isActive
                  ? `0 4px 12px ${primaryColor}30`
                  : isHovered
                    ? "0 2px 8px rgba(0, 0, 0, 0.2)"
                    : "none",
                ...bevelButton(theme, { active: isActive, hovered: isHovered }),
                ...glowButton(theme, { active: isActive, hovered: isHovered }),
                ...inkButton(theme, { active: isActive, hovered: isHovered }),
                ...prismButton(theme, { active: isActive, hovered: isHovered }),
                ...dossierButton(theme, { active: isActive, hovered: isHovered }),
                ...dialogButton(theme, { active: isActive, hovered: isHovered }),
                ...hubButton(theme, { active: isActive, hovered: isHovered }),
              }}
            >
              {theme.dialog && (
                <span
                  aria-hidden="true"
                  style={dialogCursor(theme, { active: isActive, hovered: isHovered })}
                >
                  {"\u25B6"}
                </span>
              )}
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Spacer for symmetry */}
      <div style={{ width: "90px" }} />
    </nav>
  );
}
