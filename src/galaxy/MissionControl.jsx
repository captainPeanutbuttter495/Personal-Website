// src/galaxy/MissionControl.jsx
// The heads-up display over the galaxy: a navbar of planets that flies the
// camera to each one, and a strip at the bottom saying how to get around. It
// is plain DOM beside the <Canvas>, so it also works by touch and keyboard.
import { useEffect } from "react";

import { planetsInRing } from "../planets";
import "./MissionControl.css";

// The navbar lists the planets ring by ring: centre, projects, courses.
const GROUPS = [
  planetsInRing("center"),
  planetsInRing("projects"),
  planetsInRing("courses"),
];

/** Course names are long, so the navbar shows only the code ("COMP 484"). */
function navLabel(planet) {
  return planet.ring === "courses" ? planet.label.split(":")[0] : planet.label;
}

export default function MissionControl({
  focused,
  mode,
  warping,
  onFocus,
  onOpen,
  onClear,
}) {
  // Esc releases the focused planet.
  useEffect(() => {
    if (!focused) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClear();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focused, onClear]);

  const selectPlanet = (planet) => {
    // First press flies to the planet, pressing it again opens it.
    if (focused === planet) onOpen(planet);
    else onFocus(planet);
  };

  return (
    <div className={warping ? "mc mc-warping" : "mc"}>
      <nav className="mc-nav" aria-label="Planets">
        {GROUPS.map((planets) => (
          <div key={planets[0].ring} className="mc-group">
            {planets.map((planet) => (
              <button
                key={planet.label}
                type="button"
                className="mc-row"
                title={planet.label}
                aria-current={focused === planet ? "true" : undefined}
                style={{ "--planet": planet.color }}
                onClick={() => selectPlanet(planet)}
              >
                <span className="mc-dot" aria-hidden="true" />
                {navLabel(planet)}
              </button>
            ))}
          </div>
        ))}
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
