// src/planets/smart-textile/Hint.jsx
import { Billboard, Text } from "@react-three/drei";
import { Suspense } from "react";

import { UNMIRRORED } from "./layers";
import { HINT_COLOR, HINT_SIZE } from "./tuning";

/**
 * A few words shown over a thing while the pointer is on it, turned to face
 * the camera. They wait for the font to load; the scene does not wait for
 * them.
 */
export default function Hint({ position, children }) {
  return (
    <Suspense fallback={null}>
      <Billboard position={position}>
        <Text
          layers={UNMIRRORED}
          fontSize={HINT_SIZE}
          color={HINT_COLOR}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="black"
          renderOrder={20}
        >
          {children}
        </Text>
      </Billboard>
    </Suspense>
  );
}
