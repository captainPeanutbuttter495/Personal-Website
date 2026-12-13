// src/planets/about-me/HomeWorldOverlay.jsx
// What is laid over the scene, outside the canvas: the name shown as the
// page opens, the line along the bottom that says what can be done, and the
// flash that ends a flight to one of the planets in the sky.
import WarpFlash from "../../shared/WarpFlash";
import { PROFILE } from "./content";
import {
  ARRIVAL_TITLE,
  DEPART_FLASH_START,
  DEPART_TIME,
} from "./tuning";

/**
 * @param {boolean} props.still - reduced motion: there is less to do
 * @param {Object|null} props.departing - the planet being flown to
 * @param {Function} props.onDeparted - called when the flash is full
 */
export default function HomeWorldOverlay({ still, departing, onDeparted }) {
  return (
    <>
      {ARRIVAL_TITLE && (
        <div className="home-world-title">
          <h1>{PROFILE.name}</h1>
          <p>{PROFILE.tagline}</p>
        </div>
      )}

      <div className="home-world-hint">
        {still
          ? "Click a planet to go there · Double-click a thing to open it"
          : "Click the sea · Click a planet to fly there · Double-click a thing to open it"}
      </div>

      {departing && (
        <WarpFlash
          mode="in"
          color={departing.color}
          delay={DEPART_TIME * DEPART_FLASH_START}
          duration={DEPART_TIME * (1 - DEPART_FLASH_START)}
          onDone={onDeparted}
        />
      )}
    </>
  );
}
