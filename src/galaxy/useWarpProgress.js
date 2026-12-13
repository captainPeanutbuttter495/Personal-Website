// src/galaxy/useWarpProgress.js
import { useRef } from "react";

import { WARP_IN_DURATION, WARP_OUT_DURATION } from "./tuning";

/**
 * How far along a warp is, for use inside useFrame: returns a function that
 * takes the scene clock and gives 0 to 1. The warp starts counting on the
 * first frame that sees it, so every component in the scene agrees and a
 * slow first frame does not eat the start of the animation.
 */
export function useWarpProgress(warp) {
  const started = useRef({ warp: null, time: 0 });

  return (clock) => {
    if (!warp) return 0;

    if (started.current.warp !== warp) {
      started.current = { warp, time: clock.elapsedTime };
    }

    const duration =
      warp.phase === "out" ? WARP_OUT_DURATION : WARP_IN_DURATION;
    return Math.min(1, (clock.elapsedTime - started.current.time) / duration);
  };
}
