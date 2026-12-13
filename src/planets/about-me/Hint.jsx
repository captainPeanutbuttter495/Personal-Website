// src/planets/about-me/Hint.jsx
import { Billboard, Text } from "@react-three/drei";
import { Suspense } from "react";

import { UNMIRRORED } from "./layers";
import { HINT_COLOR, HINT_SIZE } from "./tuning";

/**
 * A few words shown over a thing, turned to face the camera. They wait for
 * the font to load; the scene does not wait for them. The pointer passes
 * through them.
 */
export default function Hint({
  position,
  size = HINT_SIZE,
  color = HINT_COLOR,
  maxWidth,
  children,
}) {
  return (
    <Suspense fallback={null}>
      <Billboard position={position}>
        <Text
          layers={UNMIRRORED}
          fontSize={size}
          color={color}
          anchorX="center"
          anchorY="middle"
          textAlign="center"
          maxWidth={maxWidth}
          outlineWidth={size * 0.07}
          outlineColor="black"
          renderOrder={20}
        >
          {children}
        </Text>
      </Billboard>
    </Suspense>
  );
}
