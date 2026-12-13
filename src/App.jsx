// src/App.jsx
import { useEffect, useState } from "react";

import { PLANETS } from "./planets";
import { usePageTracking } from "./shared/usePageTracking";

// route -> () => import(page). "" is the galaxy landing page.
const PAGE_LOADERS = {
  "": () => import("./galaxy/GalaxyPage"),
  ...Object.fromEntries(
    PLANETS.filter((planet) => planet.route && planet.load).map((planet) => [
      planet.route,
      planet.load,
    ]),
  ),
};

// Loaded page components, so going back to a page is instant.
const loadedPages = {};

/**
 * GitHub Pages / base-path safe route extraction:
 * only the last URL segment matters (e.g. AboutMe, COMP484).
 * Anything that is not a known planet route is the galaxy landing page.
 */
function getRouteKey() {
  const parts = (window.location.pathname || "/").split("/").filter(Boolean);
  const last = parts.length ? parts[parts.length - 1] : "";
  return last && Object.hasOwn(PAGE_LOADERS, last) ? last : "";
}

/**
 * Each page is its own chunk, loaded the first time it is opened.
 *
 * This deliberately does not use React.lazy + <Suspense>: a react-three-fiber
 * <Canvas> suspends its parent while its scene loads (fonts, textures), and a
 * Suspense boundary above it would swap in the fallback, tear the canvas down
 * and lose the WebGL context.
 */
function usePage(routeKey) {
  const [, setLoadCount] = useState(0);

  useEffect(() => {
    if (loadedPages[routeKey]) return;
    let cancelled = false;

    PAGE_LOADERS[routeKey]().then((module) => {
      loadedPages[routeKey] = module.default;
      if (!cancelled) setLoadCount((n) => n + 1);
    });

    return () => {
      cancelled = true;
    };
  }, [routeKey]);

  return loadedPages[routeKey] || null;
}

export default function App() {
  const [routeKey, setRouteKey] = useState(() => getRouteKey());
  usePageTracking();

  useEffect(() => {
    const sync = () => setRouteKey(getRouteKey());

    window.addEventListener("popstate", sync);
    window.addEventListener("app:navigate", sync);

    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("app:navigate", sync);
    };
  }, []);

  const Page = usePage(routeKey);

  // index.css paints the body black, so there is nothing to show while loading.
  // Page is not created during render: it is a module's default export,
  // loaded once per route and cached in loadedPages.
  // eslint-disable-next-line react-hooks/static-components
  return Page ? <Page key={routeKey} /> : null;
}
