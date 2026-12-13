// src/shared/warp.js
// What one page tells the next about a warp jump. The galaxy leaves the flash
// colour for the planet page it opens, and a planet page leaves a note for the
// galaxy that the visitor is coming back.
//
// Values are read without being cleared (React may call a state initialiser
// twice) and cleared from an effect once the page has mounted.

/** Seconds the arrival flash holds, then takes to fade off the planet page. */
export const WARP_ARRIVAL_HOLD = 0.15;
export const WARP_ARRIVAL_FADE = 0.8;

let arrivalColor = null;
let returning = false;

export function setArrivalColor(color) {
  arrivalColor = color;
}

export function peekArrivalColor() {
  return arrivalColor;
}

export function clearArrivalColor() {
  arrivalColor = null;
}

export function markReturning() {
  returning = true;
}

export function isReturning() {
  return returning;
}

export function clearReturning() {
  returning = false;
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
