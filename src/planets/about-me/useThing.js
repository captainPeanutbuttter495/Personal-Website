// src/planets/about-me/useThing.js
import { useState } from "react";

import { CLICK_SLOP } from "./tuning";

/**
 * Pointer handlers for one of the things on the island: a click plays its
 * effect and a double-click opens its panel. Returns whether the pointer is
 * on it, and the handlers to spread on its group.
 */
export function useThing({ onClick, onOpen }) {
  const [hovered, setHovered] = useState(false);

  const handlers = {
    onClick: (e) => {
      e.stopPropagation();
      if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
      onClick?.();
    },
    onDoubleClick: (e) => {
      e.stopPropagation();
      onOpen?.();
    },
    onPointerOver: (e) => {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "default";
    },
  };

  return [hovered, handlers];
}
