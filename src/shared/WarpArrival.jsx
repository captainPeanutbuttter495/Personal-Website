// src/shared/WarpArrival.jsx
import { useEffect, useState } from "react";

import WarpFlash from "./WarpFlash";
import {
  WARP_ARRIVAL_FADE,
  WARP_ARRIVAL_HOLD,
  clearArrivalColor,
  markReturning,
  peekArrivalColor,
} from "./warp";

/**
 * Every planet page renders this. If the visitor warped in from the galaxy,
 * the page appears out of the flash the galaxy ended on. Leaving the page
 * (Back button or browser back) tells the galaxy to drop out of warp.
 */
export default function WarpArrival() {
  const [color, setColor] = useState(peekArrivalColor);

  useEffect(() => {
    clearArrivalColor();
    return markReturning;
  }, []);

  if (!color) return null;

  return (
    <WarpFlash
      mode="out"
      color={color}
      delay={WARP_ARRIVAL_HOLD}
      duration={WARP_ARRIVAL_FADE}
      onDone={() => setColor(null)}
    />
  );
}
