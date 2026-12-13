// src/galaxy/openPlanet.js
import { navigateTo } from "../shared/navigate";

/** A planet page's route, with the section to open it at (if any) as the hash. */
export function planetRoute(planet, sectionId) {
  return sectionId ? `${planet.route}#${sectionId}` : planet.route;
}

/**
 * Open a planet: its external site in a new tab, or its page on this site
 * (at one of its sections, when sectionId is given).
 */
export function openPlanet(planet, sectionId) {
  if (planet.url) {
    window.open(planet.url, "_blank", "noopener,noreferrer");
  } else if (planet.route) {
    navigateTo(planetRoute(planet, sectionId));
  }
}
