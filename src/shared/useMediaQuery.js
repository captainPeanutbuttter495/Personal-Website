// src/shared/useMediaQuery.js
// Whether the screen matches a CSS media query, kept up to date as the
// window is resized or a phone is turned.
import { useCallback, useSyncExternalStore } from "react";

// A phone: a narrow screen, or a short one (a phone on its side). The navbars
// fold into a drop-down on these. The galaxy's navbar does the same in CSS, so
// keep this in step with the query in src/galaxy/MissionControl.css.
export const PHONE_SCREEN = "(max-width: 720px), (max-height: 520px)";

export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
  );
}
