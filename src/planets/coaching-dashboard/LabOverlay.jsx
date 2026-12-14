// src/planets/coaching-dashboard/LabOverlay.jsx
// What is laid over the court, outside the canvas: the heading, the tag
// that names a station, and along the bottom, as the caption of a sports
// broadcast sits, the readings as a monitor shows them, how many days of
// data have come in and the note the core writes. Under those, a line
// saying what can be clicked. Styled in lab.css. Nothing here takes the
// pointer.
import { useEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "../../shared/warp";
import { LAB_EYEBROW, LAB_MOTTO } from "./content";
import { stationById } from "./stations";
import { DAYS_IN_WINDOW, DAYS_NEEDED, NOTE_TYPE_SPEED, STATION_COLORS } from "./tuning";
import { VITALS, vitalColor } from "./vitals";

const READ_EVERY = 250; // milliseconds between looks at the readings
const DAYS = Array.from({ length: DAYS_IN_WINDOW }, (_, i) => i);

function readAll(lab) {
  return VITALS.map((vital, i) => ({ ...vital.read(lab), color: vitalColor(i, lab) }));
}

/** Each vital's reading, looked up a few times a second. */
function useReadings(lab) {
  const [readings, setReadings] = useState(() => readAll(lab));

  useEffect(() => {
    const timer = setInterval(() => {
      const next = readAll(lab);
      setReadings((last) =>
        next.every(
          (reading, i) =>
            reading.value === last[i].value &&
            reading.unit === last[i].unit &&
            reading.color === last[i].color,
        )
          ? last
          : next,
      );
    }, READ_EVERY);
    return () => clearInterval(timer);
  }, [lab]);

  return readings;
}

/** Every piece of a note's text, in the order it is read. */
function piecesOf(note) {
  return [
    note.title,
    ...note.sections.flatMap((section) => [section.heading ?? "", ...section.lines]),
    note.partial ?? "",
  ];
}

/**
 * A note from the core, typed out a character at a time. It is given a new
 * key for each note, so each starts from nothing.
 */
function NoteCard({ note }) {
  const total = piecesOf(note).reduce((sum, piece) => sum + piece.length, 0);
  // With motion kept down the whole note is simply there.
  const [typed, setTyped] = useState(() => (prefersReducedMotion() ? total : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let frame;
    const started = performance.now();
    function step(now) {
      const reached = Math.min(total, Math.floor(((now - started) / 1000) * NOTE_TYPE_SPEED));
      setTyped(reached);
      if (reached < total) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [total]);

  // Each piece takes its share of what has been typed so far, in order.
  let left = typed;
  function take(text) {
    const part = text.slice(0, Math.max(0, left));
    left -= text.length;
    return part;
  }

  const title = take(note.title);
  const sections = note.sections.map((section) => ({
    heading: take(section.heading ?? ""),
    lines: section.lines.map(take),
  }));
  const partial = take(note.partial ?? "");

  return (
    <div className={`lab-note is-${note.kind}`}>
      {/* Read out whole, once; the typing is for the eye. */}
      <p className="lab-unseen">{piecesOf(note).filter(Boolean).join(". ")}</p>

      <div aria-hidden="true">
        <div className="lab-note-head">
          <p className="lab-note-label">
            <span className="lab-note-dot" />
            {note.label}
          </p>
          <p className="lab-note-sample">Sample note, from this page's simulated readings</p>
        </div>
        <div className="lab-note-head">
          <p className="lab-note-title">
            {title}
            {typed < total && <span className="lab-caret" />}
          </p>
          {partial && <p className="lab-note-partial">{partial}</p>}
        </div>
        {/* The sections stand side by side where there is room. */}
        <div className="lab-note-body">
          {sections.map((section, i) => (
            <div key={i} className="lab-note-section">
              {section.heading && <p className="lab-note-heading">{section.heading}</p>}
              <ul>{section.lines.map((line, k) => line && <li key={k}>{line}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StationTag({ station }) {
  return (
    <div className="lab-tag" style={{ "--station": STATION_COLORS[station.id] }}>
      <span className="lab-pill">{station.kind}</span>
      <strong>{station.name}</strong>
      <span className="lab-tag-line">{station.line}</span>
      <span className="lab-tag-tech">{station.tech}</span>
    </div>
  );
}

/**
 * @param {Object} props.lab - the scene's state
 * @param {string|null} props.named - the id of the station to name, or null
 * @param {Object|null} props.note - the core's last note, or null
 * @param {number} props.days - days of the week's window with data
 * @param {number} props.vital - which vital the scoreboard shows
 */
export default function LabOverlay({ lab, named, note, days, vital }) {
  const readings = useReadings(lab);
  const station = named ? stationById(named) : null;

  // The navbar is taller where its buttons wrap, so what hangs under it is
  // told how tall it is.
  const overlay = useRef();
  useEffect(() => {
    const nav = document.querySelector("nav");
    if (!nav) return undefined;
    const measure = () =>
      overlay.current?.style.setProperty("--lab-nav", `${nav.offsetHeight}px`);
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(nav);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={overlay} className="lab-overlay">
      <div className="lab-heading">
        <p className="lab-eyebrow">{LAB_EYEBROW}</p>
        <p className="lab-motto">{LAB_MOTTO}</p>
      </div>

      <div className="lab-tag-slot" aria-live="polite">
        {station && <StationTag station={station} />}
      </div>

      <div className="lab-bottom">
        <div className="lab-left">
          <dl className="lab-vitals" aria-label="Simulated readings">
            {VITALS.map((entry, i) => (
              <div
                key={entry.id}
                className={i === vital ? "lab-vital is-shown" : "lab-vital"}
                style={{ "--vital": readings[i].color }}
              >
                <dt>{entry.label}</dt>
                <dd>{readings[i].value}</dd>
                <dd className="lab-unit">{readings[i].unit}</dd>
              </div>
            ))}
          </dl>

          <div className="lab-days">
            <span className="lab-days-label">Days of data</span>
            <span className="lab-days-boxes" aria-hidden="true">
              {DAYS.map((day) => (
                <i
                  key={day}
                  className={
                    day < days ? "is-in" : day < DAYS_NEEDED ? "is-needed" : undefined
                  }
                />
              ))}
            </span>
            <span className="lab-days-count">
              {days} of {DAYS_IN_WINDOW}
              {days < DAYS_NEEDED && `, a note needs ${DAYS_NEEDED}`}
            </span>
          </div>

          <p className="lab-caption">Simulated readings. No athlete's data is shown.</p>
        </div>

        <div className="lab-note-slot" aria-live="polite">
          {note && <NoteCard key={note.id} note={note} />}
        </div>
      </div>

      <div className="lab-hints" aria-hidden="true">
        <span>click the ball</span>
        <span>click the athlete</span>
        <span>click the scoreboard</span>
        <span>click Claude</span>
      </div>
    </div>
  );
}
