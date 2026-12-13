// src/shared/navigate.js
let navigatedInsideSite = false;

/** Go to a planet page ("COMP484") or home ("") without reloading. */
export function navigateTo(route) {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "/");
  const cleanRoute = String(route || "").replace(/^\/+/, "");

  window.history.pushState({}, "", `${base}${cleanRoute}`);
  navigatedInsideSite = true;
  document.body.style.cursor = "default";

  // App.jsx re-reads window.location.pathname on this event
  window.dispatchEvent(new Event("app:navigate"));
}

/** Back to wherever the visitor came from, or to the galaxy if they landed here directly. */
export function goBack() {
  if (navigatedInsideSite) window.history.back();
  else navigateTo("");
}
