// src/galaxy/openPlanet.js
import { navigateTo } from "../shared/navigate";

/** Open a planet: its external site in a new tab, or its page on this site. */
export function openPlanet(planet) {
  if (planet.url) {
    window.open(planet.url, "_blank", "noopener,noreferrer");
  } else if (planet.route) {
    navigateTo(planet.route);
  }
}
