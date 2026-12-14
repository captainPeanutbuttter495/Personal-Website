// src/galaxy/MissionControl.jsx
// The heads-up display over the galaxy: a navbar of planets that flies the
// camera to each one, and a strip at the bottom saying how to get around.
// For a focused planet the strip also lists its page's sections (its moons).
// On a narrow screen the navbar folds into one button that drops the list down.
// It is plain DOM beside the <Canvas>, so it also works by touch and keyboard.
import { useEffect, useRef, useState } from "react";

import { planetsInRing } from "../planets";
import "./MissionControl.css";

// The navbar lists the planets ring by ring: centre, projects, courses.
const GROUPS = [
  planetsInRing("center"),
  planetsInRing("projects"),
  planetsInRing("courses"),
];

export default function MissionControl({
  focused,
  mode,
  warping,
  onFocus,
  onOpen,
  onClear,
}) {
  // Whether the planet list is dropped down. Only narrow screens fold the
  // list away (see MissionControl.css); on a wide one it always shows.
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = useRef(null);

  // Esc closes the dropped-down list, or else releases the focused planet.
  useEffect(() => {
    if (!focused && !menuOpen) return;

    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      if (menuOpen) setMenuOpen(false);
      else onClear();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focused, menuOpen, onClear]);

  // A press anywhere outside the dropped-down list closes it.
  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (e) => {
      if (!nav.current?.contains(e.target)) setMenuOpen(false);
    };

    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);

  const selectPlanet = (planet) => {
    // The list folds away so the planet it flies to can be seen.
    setMenuOpen(false);
    // First press flies to the planet, pressing it again opens it.
    if (focused === planet) onOpen(planet);
    else onFocus(planet);
  };

  return (
    <div className={warping ? "mc mc-warping" : "mc"}>
      <nav
        ref={nav}
        className={menuOpen ? "mc-nav mc-nav-open" : "mc-nav"}
        aria-label="Planets"
      >
        {/* Narrow screens only: shows the focused planet, drops the list down. */}
        <button
          type="button"
          className="mc-toggle"
          aria-expanded={menuOpen}
          aria-controls="mc-list"
          style={focused ? { "--planet": focused.color } : undefined}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="mc-dot" aria-hidden="true" />
          <span className="mc-toggle-label">
            {focused ? focused.label : "Planets"}
          </span>
          <span className="mc-chevron" aria-hidden="true" />
        </button>

        <div id="mc-list" className="mc-list">
          {GROUPS.map((planets) => (
            <div key={planets[0].ring} className="mc-group">
              {planets.map((planet) => (
                <button
                  key={planet.label}
                  type="button"
                  className="mc-row"
                  aria-current={focused === planet ? "true" : undefined}
                  style={{ "--planet": planet.color }}
                  onClick={() => selectPlanet(planet)}
                >
                  <span className="mc-dot" aria-hidden="true" />
                  {planet.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </nav>

      <div className="mc-panel mc-status" aria-live="polite">
        {focused ? (
          <>
            <span className="mc-target" style={{ "--planet": focused.color }}>
              <span className="mc-target-state">
                {mode === "focusing" ? "Acquiring target" : "Target locked"}
              </span>
              <span className="mc-target-name">{focused.label}</span>
            </span>
            {focused.sections && (
              <span
                className="mc-sections"
                style={{ "--planet": focused.color }}
              >
                {focused.sections.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    className="mc-button mc-section"
                    onClick={() => onOpen(focused, section.id)}
                  >
                    {section.label}
                  </button>
                ))}
              </span>
            )}
            <button
              type="button"
              className="mc-button mc-button-primary"
              onClick={() => onOpen(focused)}
            >
              Open{focused.url ? " ↗" : ""}
            </button>
            <button type="button" className="mc-button" onClick={onClear}>
              Release
            </button>
          </>
        ) : (
          <span className="mc-hint">
            <span className="mc-hint-mouse">
              Click a planet to focus · double-click to open
            </span>
            <span className="mc-hint-touch">
              Tap a planet to focus, then Open
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
