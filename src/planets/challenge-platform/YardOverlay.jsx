// src/planets/challenge-platform/YardOverlay.jsx
// What is laid over the yard, outside the canvas: the heading, the readout
// that names a part, and along the bottom the state of the build on the left
// and the steps of a team's entry on the right. Under those, a line saying
// what can be clicked. Styled in yard.css. Nothing here takes the pointer.
import { useEffect, useRef } from "react";

import { YARD_EYEBROW, YARD_MOTTO } from "./content";
import { PLATES_TOTAL, SHIPS } from "./layout";
import { ENTRY_STEPS, ROLES, STATUS, STATUS_AS_OF, countByStatus, describe } from "./parts";

const COUNTS = countByStatus();
const LEGEND = ["built", "building", "planned"];
const PLATES = Array.from({ length: PLATES_TOTAL }, (_, n) => n);

function roleName(id) {
  return ROLES.find((role) => role.id === id)?.name ?? "";
}

function Readout({ thing }) {
  return (
    <div
      className={`yard-tag is-${thing.status}`}
      style={thing.color ? { "--yard-mark": thing.color } : undefined}
    >
      <span className="yard-pill">
        {STATUS[thing.status].label} · {thing.stands}
      </span>
      <strong>{thing.name}</strong>
      <span className="yard-tag-line">{thing.line}</span>
      <span className="yard-tag-tech">{thing.tech}</span>
    </div>
  );
}

/**
 * @param {string|null} props.named - the id of the part to name, or null
 * @param {number} props.plates - plates on the database bay
 * @param {boolean} props.drawing - true while the blueprint is up
 * @param {Object|null} props.entry - { step, done }: how far the last entry
 *   has got, or null before any has set off
 */
export default function YardOverlay({ named, plates, drawing, entry }) {
  const thing = describe(named, SHIPS);

  // The navbar is taller where its buttons wrap, so what hangs under it is
  // told how tall it is.
  const overlay = useRef();
  useEffect(() => {
    const nav = document.querySelector("nav");
    if (!nav) return undefined;
    const measure = () =>
      overlay.current?.style.setProperty("--yard-nav", `${nav.offsetHeight}px`);
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(nav);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={overlay} className="yard-overlay">
      <div className="yard-heading">
        <p className="yard-eyebrow">{YARD_EYEBROW}</p>
        <p className="yard-motto">{YARD_MOTTO}</p>
        {drawing && <p className="yard-view">Blueprint view</p>}
      </div>

      <div className="yard-tag-slot" aria-live="polite">
        {thing && <Readout key={thing.id} thing={thing} />}
      </div>

      <div className="yard-bottom">
        <div className="yard-left">
          <dl className="yard-legend" aria-label="State of the build">
            {LEGEND.map((status) => (
              <div key={status} className={`yard-key is-${status}`}>
                <dt>
                  <i aria-hidden="true" />
                  {STATUS[status].label}
                </dt>
                <dd>{COUNTS[status]}</dd>
              </div>
            ))}
          </dl>

          <div className="yard-plates">
            <span className="yard-plates-label">Database bay</span>
            <span className="yard-plates-boxes" aria-hidden="true">
              {PLATES.map((n) => (
                <i key={n} className={n < plates ? "is-on" : undefined} />
              ))}
            </span>
            <span className="yard-plates-count">
              {plates} of {PLATES_TOTAL} plates
            </span>
          </div>

          <p className="yard-caption">A sketch of the build. Status as of {STATUS_AS_OF}.</p>
        </div>

        <div className="yard-right">
          <p className="yard-steps-label">An entry&apos;s path</p>
          <ol className="yard-steps" aria-live="polite">
            {ENTRY_STEPS.map((step, i) => {
              const done = entry && i <= entry.step;
              const now = entry && !entry.done && i === entry.step;
              return (
                <li key={step.id} className={now ? "is-now" : done ? "is-done" : undefined}>
                  <span className="yard-step-name">{step.label}</span>
                  <span className="yard-step-role">{roleName(step.role)}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="yard-hints" aria-hidden="true">
        <span>click the database bay</span>
        <span>click the drafting office</span>
        <span>click a docking port</span>
        <span>click anything else</span>
      </div>
    </div>
  );
}
