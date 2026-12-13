// src/planets/hsi-website/NetworkOverlay.jsx
// What is laid over the map, outside the canvas: the Hub's name and motto,
// the Dark / Light switch, the site's numbers, the tag that names a campus,
// and a line saying what can be clicked. Styled in hub.css.
import { useEffect, useState } from "react";

import { prefersReducedMotion } from "../../shared/warp";
import { KIND_LABELS, HUB, NETWORK_SIZE } from "./campuses";
import {
  HUB_HOME,
  HUB_MOTTO,
  HUB_NAME,
  PARTNERS_LABEL,
  STATS,
} from "./content";
import { COUNT_TIME } from "./tuning";

/**
 * A number that counts up from 0 each time `run` changes. Before the first
 * run, and with motion kept down, it simply shows the number.
 */
function useCountUp(target, run) {
  const [shown, setShown] = useState(target);

  useEffect(() => {
    if (run === 0 || prefersReducedMotion()) return undefined;

    let frame;
    const started = performance.now();
    function step(now) {
      const gone = Math.min(1, (now - started) / (COUNT_TIME * 1000));
      // Fast at first, slowing into the last figures.
      setShown(Math.round(target * (1 - (1 - gone) ** 3)));
      if (gone < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, run]);

  return shown;
}

function Stat({ value, suffix = "", label, run }) {
  const shown = useCountUp(value, run);
  return (
    <div className="hub-stat">
      <dt>{label}</dt>
      <dd>
        {shown.toLocaleString("en-US")}
        {suffix}
      </dd>
    </div>
  );
}

/** The switch's mark: a circle, half filled, as on the site. */
function ContrastMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 18a6 6 0 0 0 0-12v12z" />
    </svg>
  );
}

/**
 * @param {boolean} props.light - true once the switch is on Light
 * @param {Function} props.onSwitch - called when the switch is pressed
 * @param {Object|string|null} props.named - the campus to name in the tag,
 *   "hub" for CSUN, or null for none
 * @param {Object} props.launch - { run, reached }: how many launches there
 *   have been, and how many campuses the last has reached
 */
export default function NetworkOverlay({ light, onSwitch, named, launch }) {
  const place = named === "hub" ? HUB : named;
  // Before any launch every partner is counted; during one, CSUN and the
  // campuses the wave has reached so far.
  const partners = launch.run === 0 ? NETWORK_SIZE : 1 + launch.reached;
  // The switch says what it turns to, as the site's does.
  const turnsTo = light ? "Dark" : "Light";

  return (
    <div className={light ? "hub-overlay is-light" : "hub-overlay"}>
      <div className="hub-heading">
        <p className="hub-eyebrow">
          {HUB_NAME} <span aria-hidden="true">·</span> {HUB_HOME}
        </p>
        <p className="hub-motto">{HUB_MOTTO}</p>
      </div>

      <button
        type="button"
        className="hub-switch"
        onClick={onSwitch}
        aria-label={`Switch to ${turnsTo.toLowerCase()} mode`}
      >
        <ContrastMark />
        <span>{turnsTo}</span>
      </button>

      <dl className="hub-stats" aria-label="By the numbers">
        {STATS.map((stat) => (
          <Stat key={stat.label} {...stat} run={launch.run} />
        ))}
        <div className="hub-stat">
          <dt>{PARTNERS_LABEL}</dt>
          <dd>{partners}</dd>
        </div>
      </dl>

      <div className="hub-tag" aria-live="polite">
        {place && (
          <div className={`hub-tag-card is-${place.kind}`}>
            <span className="hub-pill">{KIND_LABELS[place.kind]}</span>
            <strong>{place.kind === "hub" ? `${place.name} at ${HUB_HOME}` : place.name}</strong>
            <span className="hub-where">
              {place.city}, {place.state}
            </span>
          </div>
        )}
      </div>

      <div className="hub-hints" aria-hidden="true">
        <span>click a campus</span>
        <span>click CSUN to launch a challenge</span>
        <span>click the map</span>
      </div>
    </div>
  );
}
